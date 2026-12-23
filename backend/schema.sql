CREATE TABLE IF NOT EXISTS public.tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (length(trim(title)) > 0),
  description text NOT NULL CHECK (length(trim(description)) > 0),
  priority text NOT NULL CHECK (priority IN ('Low','Medium','High')),
  "dueDate" date NOT NULL,
  status text NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending','Done')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
-- No public policies: only the server's service-role key accesses records.
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tasks TO service_role;
