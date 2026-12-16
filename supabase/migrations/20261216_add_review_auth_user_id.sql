alter table public."Reviews"
add column if not exists auth_user_id uuid
references auth.users (id)
on delete set null;

create index if not exists reviews_auth_user_id_created_at_idx
on public."Reviews" (auth_user_id, created_at desc);
