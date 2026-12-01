BEGIN;
ALTER TABLE public.clients
  ADD COLUMN person_type text,
  ADD COLUMN cpf text,
  ADD COLUMN social_name text,
  ADD COLUMN identity_number text,
  ADD COLUMN identity_issuer text,
  ADD COLUMN identity_issued_on date,
  ADD COLUMN birth_date date,
  ADD COLUMN nationality text,
  ADD COLUMN birthplace text,
  ADD COLUMN marital_status text,
  ADD COLUMN profession text,
  ADD COLUMN mother_name text,
  ADD COLUMN father_name text,
  ADD COLUMN spouse_name text,
  ADD COLUMN postal_code text,
  ADD COLUMN street text,
  ADD COLUMN street_number text,
  ADD COLUMN complement text,
  ADD COLUMN district text,
  ADD COLUMN city text,
  ADD COLUMN state text,
  ADD CONSTRAINT clients_person_type_check CHECK (person_type IN ('individual','company'));
NOTIFY pgrst, 'reload schema';
COMMIT;
