/// <reference types="vite/client" />
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase credentials missing. Please check your environment variables.');
}

/**
 * Supabase Schema Setup:
 * 
 * create table profiles (
 *   id uuid references auth.users not null primary key,
 *   email text,
 *   first_name text,
 *   middle_name text,
 *   surname text,
 *   address text,
 *   province text,
 *   location text,
 *   coin_balance integer default 0,
 *   referral_profit float default 0,
 *   referred_count integer default 0,
 *   has_topped_up boolean default false,
 *   personal_ref text,
 *   is_under_review boolean default false,
 *   user_avatar text,
 *   bank_details jsonb,
 *   has_bank_details boolean default false,
 *   wallet_transactions jsonb,
 *   is_enabled boolean default true,
 *   show_referral_popup boolean default false,
 *   is_admin boolean default false,
 *   updated_at timestamp with time zone default now()
 * );
 * 
 * -- Set up Row Level Security (RLS)
 * alter table profiles enable row level security;
 * 
 * create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
 * create policy "Users can update own profile" on profiles for update using (auth.uid() = id);
 * create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = id);
 */
export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '');
