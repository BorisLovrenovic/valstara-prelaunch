-- Founder decision 2026-12-13: referral coupons per referral (ADR-025 as
-- amended). At 3 confirmed referrals a member earns their own coupon at 5%.
-- Each later confirmed referral earns one more coupon for the member and one
-- for the friend, both at the member's level before that friend: 5% from the
-- 4th to the 6th, then 5% more every 3 referrals, up to 30%. The figures are
-- configuration in src/server/referral/config.ts; this migration creates the
-- friend's coupon and recomputes both from the edges as they stand now.

-- 1. The friend's coupon. Derived state, like the member's: the application
--    recomputes it from the referrer's confirmed, non-voided referrals inside
--    every confirmation, void and un-void, the daily repair and the handoff.
--    One per referred person, as there is one edge per referred person.
--    `settled` cannot be stored: the main platform applies it to the friend's
--    own order after handoff, or it is void.
CREATE TABLE referral_friend_coupon (
  id uuid PRIMARY KEY,
  subscriber_id uuid NOT NULL REFERENCES subscriber(id),
  edge_id uuid NOT NULL REFERENCES referral_edge(id),
  percent smallint CHECK (percent BETWEEN 1 AND 100),
  state text NOT NULL CHECK (state IN ('held', 'void')),
  expiry_basis text NOT NULL DEFAULT 'public_launch'
    CHECK (expiry_basis = 'public_launch'),
  created_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL,
  CONSTRAINT referral_friend_coupon_one_per_friend UNIQUE (subscriber_id),
  CONSTRAINT referral_friend_coupon_one_per_edge UNIQUE (edge_id),
  CONSTRAINT referral_friend_coupon_percent_shape
    CHECK ((state = 'held') = (percent IS NOT NULL)),
  CONSTRAINT referral_friend_coupon_updated_after_created
    CHECK (updated_at >= created_at)
);

-- The application inserts and recomputes friend coupons, and erasure deletes
-- them (E9-05). It can never change a coupon's friend, edge or basis.
GRANT SELECT, DELETE ON TABLE referral_friend_coupon TO valstara_app;
GRANT INSERT (id, subscriber_id, edge_id, percent, state, created_at, updated_at)
  ON TABLE referral_friend_coupon TO valstara_app;
GRANT UPDATE (percent, state, updated_at)
  ON TABLE referral_friend_coupon TO valstara_app;

-- A friend whose erasure is requested or done gets no new coupon. The
-- recompute already skips them under a share lock on their row; this is the
-- database's own refusal (rule 19).
CREATE FUNCTION reject_erasure_friend_coupon() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE current_status text;
BEGIN
  SELECT status INTO current_status FROM subscriber
  WHERE id = NEW.subscriber_id FOR SHARE;
  IF current_status IN ('erasure_pending', 'erased') THEN
    RAISE EXCEPTION 'an erasure subject cannot receive a friend coupon';
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER referral_friend_coupon_erasure_guard
BEFORE INSERT ON referral_friend_coupon
FOR EACH ROW EXECUTE FUNCTION reject_erasure_friend_coupon();

-- 2. The member's coupons under the new figures. Coupon 1 is their own;
--    coupon n after it was earned by their referral number n + 2. Coupons past
--    the count are void; earlier ones are held at their percent.
CREATE TEMPORARY TABLE coupon_count ON COMMIT DROP AS
SELECT referrer_id, GREATEST(count(*)::integer - 2, 0) AS coupons
FROM referral_edge
WHERE state = 'confirmed' AND voided_at IS NULL AND referrer_id IS NOT NULL
GROUP BY referrer_id;

UPDATE referral_coupon coupon
SET state = 'void', percent = NULL, updated_at = CURRENT_TIMESTAMP
WHERE coupon.state = 'held' AND coupon.coupon_number > COALESCE(
  (SELECT counted.coupons FROM coupon_count counted
   WHERE counted.referrer_id = coupon.subscriber_id), 0);

INSERT INTO referral_coupon (
  id, subscriber_id, coupon_number, percent, state, created_at, updated_at
)
SELECT gen_random_uuid(), counted.referrer_id, number,
  LEAST(30, 5 * (1 + GREATEST(number - 2, 0) / 3)), 'held',
  CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM coupon_count counted
CROSS JOIN LATERAL generate_series(1, counted.coupons) AS number
ON CONFLICT (subscriber_id, coupon_number) DO UPDATE
SET state = 'held', percent = EXCLUDED.percent,
  updated_at = GREATEST(EXCLUDED.updated_at, referral_coupon.created_at)
WHERE referral_coupon.state <> 'held'
  OR referral_coupon.percent <> EXCLUDED.percent;

-- 3. The friends' coupons: every member referral past the third, in the
--    referrer's confirmation order. A partner's referral carries the partner's
--    welcome discount instead, and an erased friend has no coupon.
INSERT INTO referral_friend_coupon (
  id, subscriber_id, edge_id, percent, state, created_at, updated_at
)
SELECT gen_random_uuid(), ranked.referred_id, ranked.id,
  LEAST(30, 5 * (1 + (ranked.position - 4) / 3)), 'held',
  CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM (
  SELECT edge.id, edge.referred_id, edge.partner_id,
    row_number() OVER (
      PARTITION BY edge.referrer_id ORDER BY edge.confirmed_at, edge.id
    )::integer AS position
  FROM referral_edge edge
  WHERE edge.state = 'confirmed' AND edge.voided_at IS NULL
    AND edge.referrer_id IS NOT NULL
) ranked
JOIN subscriber friend ON friend.id = ranked.referred_id
WHERE ranked.position > 3 AND ranked.partner_id IS NULL
  AND friend.status NOT IN ('erasure_pending', 'erased');
