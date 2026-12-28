CREATE TRIGGER IF NOT EXISTS prevent_multiple_administrators
BEFORE INSERT ON administrators
WHEN (SELECT COUNT(*) FROM administrators) >= 1
BEGIN
  SELECT RAISE(ABORT, 'Only one administrator is allowed.');
END;
