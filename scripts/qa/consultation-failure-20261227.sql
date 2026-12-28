-- Read-only. Select attempts by the admin report's last-activity clock (received_at).
-- Retrieve all their failures, including retries that preceded the time window.
WITH candidates AS (
  SELECT DISTINCT progress_metadata->>'attemptId' AS attempt_id
  FROM spacebogam_funnel_events
  WHERE company_id = '4206bdfd-b51d-4433-9f8e-c854131948cc'
    AND is_active AND NOT is_test AND event_name = 'consult_progress'
    AND received_at >= TIMESTAMPTZ '2026-12-27 14:06:00+09'
    AND received_at <  TIMESTAMPTZ '2026-12-27 14:17:00+09'
)
SELECT dense_rank() OVER (ORDER BY c.attempt_id) AS attempt_group,
       e.received_at AT TIME ZONE 'Asia/Seoul' AS received_kst,
       e.progress_metadata->>'submitAttempt' AS submission_number,
       e.progress_metadata->>'errorType' AS error_type,
       e.progress_metadata->>'httpStatus' AS http_status
FROM spacebogam_funnel_events e
JOIN candidates c ON c.attempt_id = e.progress_metadata->>'attemptId'
WHERE e.company_id = '4206bdfd-b51d-4433-9f8e-c854131948cc'
  AND e.is_active AND NOT e.is_test AND e.event_name = 'consult_progress'
  AND e.progress_metadata->>'stepAction' = 'submit_failure'
ORDER BY attempt_group, received_kst;
