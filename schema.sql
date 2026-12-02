CREATE TABLE IF NOT EXISTS users(id serial PRIMARY KEY,name text NOT NULL,email text UNIQUE NOT NULL,password text NOT NULL,role text NOT NULL DEFAULT 'client');
ALTER TABLE users ADD COLUMN IF NOT EXISTS google_sub text;
ALTER TABLE users ALTER COLUMN password DROP NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS germax_users_google_sub ON users(google_sub);
CREATE TABLE IF NOT EXISTS requests(id serial PRIMARY KEY,user_id int REFERENCES users(id),kind text NOT NULL,category text NOT NULL,description text NOT NULL,status text NOT NULL DEFAULT 'Recebido',created_at timestamptz DEFAULT now(),response text DEFAULT '',assigned text DEFAULT '');
CREATE TABLE IF NOT EXISTS reviews(id serial PRIMARY KEY,user_id int REFERENCES users(id),rating int CHECK(rating BETWEEN 1 AND 5),comment text NOT NULL,approved boolean DEFAULT false,created_at timestamptz DEFAULT now());

CREATE TABLE IF NOT EXISTS settings(key text PRIMARY KEY,value text NOT NULL);

-- V15: additive migrations only.
CREATE TABLE IF NOT EXISTS germax_policies(
 id serial PRIMARY KEY,user_id int NOT NULL REFERENCES users(id),category text NOT NULL,
 insurer text NOT NULL,policy_number text NOT NULL,starts_on date,ends_on date,
 status text NOT NULL DEFAULT 'Ativa',notes text NOT NULL DEFAULT '',created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS germax_notifications(
 id serial PRIMARY KEY,user_id int NOT NULL REFERENCES users(id),request_id int REFERENCES requests(id),
 message text NOT NULL,created_at timestamptz NOT NULL DEFAULT now(),read_at timestamptz
);
CREATE INDEX IF NOT EXISTS germax_notifications_user ON germax_notifications(user_id,id DESC);
CREATE TABLE IF NOT EXISTS germax_audit(
 id bigserial PRIMARY KEY,actor_id int REFERENCES users(id),action text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS germax_request_events (
 id bigserial PRIMARY KEY,
 request_id int NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
 status text,
 response_changed boolean NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 CHECK (status IS NOT NULL OR response_changed)
);
CREATE INDEX IF NOT EXISTS germax_request_events_request ON germax_request_events(request_id,id);
CREATE OR REPLACE FUNCTION germax_request_notification() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF NEW.status IS DISTINCT FROM OLD.status OR NEW.response IS DISTINCT FROM OLD.response THEN
 INSERT INTO germax_request_events(request_id,status,response_changed)
 VALUES(NEW.id,
        CASE WHEN NEW.status IS DISTINCT FROM OLD.status THEN NEW.status END,
        NEW.response IS DISTINCT FROM OLD.response);
 INSERT INTO germax_notifications(user_id,request_id,message)
 VALUES(NEW.user_id,NEW.id,'Seu protocolo GER-'||lpad(NEW.id::text,6,'0')||' recebeu uma atualização: '||NEW.status);
 END IF;
 RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS germax_request_notification_trigger ON requests;
CREATE TRIGGER germax_request_notification_trigger AFTER UPDATE ON requests FOR EACH ROW EXECUTE FUNCTION germax_request_notification();

-- V16 additive tables
CREATE TABLE IF NOT EXISTS germax_chat(
 id bigserial PRIMARY KEY,request_id int NOT NULL REFERENCES requests(id),
 sender_id int NOT NULL REFERENCES users(id),sender_role text NOT NULL,
 body text NOT NULL,created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS germax_chat_request ON germax_chat(request_id,id);
CREATE TABLE IF NOT EXISTS germax_appointments(
 id serial PRIMARY KEY,user_id int NOT NULL REFERENCES users(id),requested_at timestamp NOT NULL,
 reason text NOT NULL,status text NOT NULL DEFAULT 'Pendente',created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS germax_confirmed_appointment ON germax_appointments(requested_at) WHERE status='Confirmado';
CREATE TABLE IF NOT EXISTS germax_sales(
 id serial PRIMARY KEY,request_id int NOT NULL UNIQUE REFERENCES requests(id),
 amount_cents bigint NOT NULL CHECK(amount_cents>=0),commission_cents bigint NOT NULL CHECK(commission_cents>=0),
 sold_on date NOT NULL,created_at timestamptz NOT NULL DEFAULT now()
);
