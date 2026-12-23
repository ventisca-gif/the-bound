-- The Bound · partidas en la nube con código corto (6.22) + límite de 2 dispositivos por código (7.19).
-- Se pega ENTERO en Supabase › SQL Editor del proyecto «thebound» y se pulsa Run. Se puede ejecutar las veces que haga
-- falta: NO borra ninguna partida (todo es «if not exists» / «create or replace»).
-- La clave pública (publishable/anon) no puede leer ni borrar las tablas: RLS activado y sin políticas. Solo estas funciones.

-- ---------- partidas (igual que en la 6.22) ----------
create table if not exists public.cloud_saves (
  code text primary key check (code ~ '^[A-Z2-9]{8}$'),
  secret_hash text not null,
  data text not null check (length(data) <= 3000000),
  game_ver text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.cloud_saves enable row level security;

create extension if not exists pgcrypto with schema extensions;

-- ---------- 7.19: dispositivos que usan cada código (máximo 2: p. ej. el APK original y la edición Play Store) ----------
create table if not exists public.cloud_devices (
  code text not null references public.cloud_saves(code) on delete cascade,
  device text not null check (device ~ '^[A-Za-z0-9]{16,40}$'),
  label text,
  first_at timestamptz not null default now(),
  last_at timestamptz not null default now(),
  primary key (code, device)
);
alter table public.cloud_devices enable row level security;

-- subir (6.22): el móvil que crea el código guarda un secreto; otro móvil no puede sobrescribirlo
create or replace function public.tb_save_upload(p_code text, p_secret text, p_data text, p_ver text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare h text := encode(extensions.digest(p_secret, 'sha256'), 'hex'); old text;
begin
  if p_code !~ '^[A-Z2-9]{8}$' or length(p_secret) < 16 or length(p_data) > 3000000 then return 'bad'; end if;
  select secret_hash into old from cloud_saves where code = p_code;
  if old is null then
    insert into cloud_saves(code, secret_hash, data, game_ver) values (p_code, h, p_data, p_ver);
    return 'new';
  end if;
  if old <> h then return 'taken'; end if;
  update cloud_saves set data = p_data, game_ver = p_ver, updated_at = now() where code = p_code;
  return 'ok';
end $$;

-- subir (7.19): igual, y el móvil del dueño cuenta como uno de los 2 dispositivos
create or replace function public.tb_save_upload2(p_code text, p_secret text, p_data text, p_ver text, p_device text, p_label text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare r text;
begin
  if p_device !~ '^[A-Za-z0-9]{16,40}$' then return 'bad'; end if;
  r := tb_save_upload(p_code, p_secret, p_data, p_ver);
  if r in ('new', 'ok') then
    insert into cloud_devices(code, device, label) values (p_code, p_device, left(p_label, 40))
      on conflict (code, device) do update set last_at = now(), label = excluded.label;
  end if;
  return r;
end $$;

-- bajar (7.19): devuelve la partida, o 'LIMIT' si el código ya lo usan 2 dispositivos distintos de este
create or replace function public.tb_save_download2(p_code text, p_device text, p_label text)
returns text language plpgsql security definer set search_path = public as $$
declare c text := upper(p_code); d text; n int;
begin
  if c !~ '^[A-Z2-9]{8}$' or p_device !~ '^[A-Za-z0-9]{16,40}$' then return null; end if;
  select data into d from cloud_saves where code = c;
  if d is null then return null; end if;
  if exists (select 1 from cloud_devices where code = c and device = p_device) then
    update cloud_devices set last_at = now() where code = c and device = p_device;
    return d;
  end if;
  select count(*) into n from cloud_devices where code = c;
  if n >= 2 then return 'LIMIT'; end if;
  insert into cloud_devices(code, device, label) values (c, p_device, left(p_label, 40));
  return d;
end $$;

-- bajar (6.22, versiones antiguas del juego): solo códigos que todavía no usa ningún dispositivo con la 7.19 o posterior;
-- así una versión vieja no puede saltarse el límite
create or replace function public.tb_save_download(p_code text)
returns text language sql security definer set search_path = public as $$
  select s.data from cloud_saves s where s.code = upper(p_code)
    and not exists (select 1 from cloud_devices d where d.code = s.code)
$$;

-- el dueño (con su secreto) ve los dispositivos de su código
create or replace function public.tb_save_devices(p_code text, p_secret text)
returns table(device text, label text, last_at timestamptz) language plpgsql security definer set search_path = public, extensions as $$
begin
  if not exists (select 1 from cloud_saves s where s.code = p_code and s.secret_hash = encode(extensions.digest(p_secret, 'sha256'), 'hex')) then return; end if;
  return query select d.device, d.label, d.last_at from cloud_devices d where d.code = p_code order by d.first_at;
end $$;

-- el dueño libera todos los dispositivos menos el suyo (cambió de móvil, o alguien copió su código)
create or replace function public.tb_save_release(p_code text, p_secret text, p_keep text)
returns int language plpgsql security definer set search_path = public, extensions as $$
declare n int;
begin
  if not exists (select 1 from cloud_saves s where s.code = p_code and s.secret_hash = encode(extensions.digest(p_secret, 'sha256'), 'hex')) then return -1; end if;
  delete from cloud_devices where code = p_code and device <> coalesce(p_keep, '');
  get diagnostics n = row_count;
  return n;
end $$;

-- un dispositivo deja de usar un código (p. ej. al borrar la partida bajada)
create or replace function public.tb_save_leave(p_code text, p_device text)
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  delete from cloud_devices where code = upper(p_code) and device = p_device;
  get diagnostics n = row_count;
  return n;
end $$;

revoke all on function public.tb_save_upload(text,text,text,text) from public;
revoke all on function public.tb_save_download(text) from public;
revoke all on function public.tb_save_upload2(text,text,text,text,text,text) from public;
revoke all on function public.tb_save_download2(text,text,text) from public;
revoke all on function public.tb_save_devices(text,text) from public;
revoke all on function public.tb_save_release(text,text,text) from public;
revoke all on function public.tb_save_leave(text,text) from public;
grant execute on function public.tb_save_upload(text,text,text,text) to anon;
grant execute on function public.tb_save_download(text) to anon;
grant execute on function public.tb_save_upload2(text,text,text,text,text,text) to anon;
grant execute on function public.tb_save_download2(text,text,text) to anon;
grant execute on function public.tb_save_devices(text,text) to anon;
grant execute on function public.tb_save_release(text,text,text) to anon;
grant execute on function public.tb_save_leave(text,text) to anon;

-- ---------- 8.08: eliminar cuenta (igual que tools/nube/borrar.sql) ----------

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
