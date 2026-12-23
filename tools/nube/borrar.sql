-- The Bound 8.08 · eliminar cuenta (pedido de Google Play). Se pega ENTERO en Supabase › SQL Editor y se pulsa Run.
-- Se puede ejecutar las veces que haga falta: no borra ninguna partida al ejecutarlo.

-- 1) El juego borra su copia de la nube (solo el móvil que creó el código, con su secreto).
create or replace function public.tb_save_delete(p_code text, p_secret text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare h text := encode(extensions.digest(coalesce(p_secret, ''), 'sha256'), 'hex'); old text;
begin
  select secret_hash into old from cloud_saves where code = upper(p_code);
  if old is null then return 'none'; end if;
  if old <> h then return 'bad'; end if;
  delete from cloud_saves where code = upper(p_code);   -- cloud_devices se borra solo (on delete cascade)
  return 'ok';
end $$;
revoke all on function public.tb_save_delete(text,text) from public;
grant execute on function public.tb_save_delete(text,text) to anon;

-- 2) Solicitudes de borrado desde la página web (eliminar-cuenta.html), para quien ya no tiene el juego.
create table if not exists public.delete_requests (
  id bigint generated always as identity primary key,
  code text check (code is null or code ~ '^[A-Z2-9]{8}$'),
  name text check (name is null or length(name) <= 40),
  note text check (note is null or length(note) <= 500),
  app text check (app is null or length(app) <= 20),
  created_at timestamptz not null default now(),
  done_at timestamptz
);
alter table public.delete_requests enable row level security;   -- sin políticas: la clave pública no puede leerla

create or replace function public.tb_delete_request(p_code text, p_name text, p_note text, p_app text)
returns text language plpgsql security definer set search_path = public as $$
declare c text := nullif(upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g')), '');
begin
  if c is not null and c !~ '^[A-Z2-9]{8}$' then return 'fmt'; end if;
  if c is null and coalesce(trim(p_name), '') = '' then return 'empty'; end if;
  if (select count(*) from delete_requests where created_at > now() - interval '1 hour') > 200 then return 'busy'; end if;
  insert into delete_requests(code, name, note, app) values (c, left(trim(p_name), 40), left(p_note, 500), left(p_app, 20));
  return 'ok';
end $$;
revoke all on function public.tb_delete_request(text,text,text,text) from public;
grant execute on function public.tb_delete_request(text,text,text,text) to anon;
