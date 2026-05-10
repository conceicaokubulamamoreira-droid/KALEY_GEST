// src/lib/supabase.js — KALEY GEST
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// ── AUTH ──────────────────────────────────────────────────────
export const authApi = {
  signIn:  (email, password) => supabase.auth.signInWithPassword({ email, password }),
  signUp:  (email, password) => supabase.auth.signUp({ email, password }),
  signOut: () => supabase.auth.signOut(),
  getUser: () => supabase.auth.getUser(),
  onAuthChange: (cb) => supabase.auth.onAuthStateChange(cb),
};

// ── CUSTOMERS ─────────────────────────────────────────────────
export const customersApi = {
  getAll: async () => {
    const { data, error } = await supabase
      .from("customers").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
  create: async (payload) => {
    const { data: { user } } = await supabase.auth.getUser();
    const { data, error } = await supabase
      .from("customers").insert({ ...payload, user_id: user.id }).select().single();
    if (error) throw error;
    return data;
  },
  update: async (id, payload) => {
    const { data, error } = await supabase
      .from("customers").update(payload).eq("id", id).select().single();
    if (error) throw error;
    return data;
  },
  delete: async (id) => {
    const { error } = await supabase.from("customers").delete().eq("id", id);
    if (error) throw error;
  },
};

// ── PAYMENTS ──────────────────────────────────────────────────
export const paymentsApi = {
  getAll: async () => {
    const { data, error } = await supabase
      .from("payments").select("*, customers(name)").order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
  create: async (payload) => {
    const { data: { user } } = await supabase.auth.getUser();
    const { data, error } = await supabase
      .from("payments").insert({ ...payload, user_id: user.id }).select().single();
    if (error) throw error;
    return data;
  },
  togglePaid: async (id, paid) => {
    const { data, error } = await supabase
      .from("payments").update({ paid, paid_at: paid ? new Date().toISOString() : null })
      .eq("id", id).select().single();
    if (error) throw error;
    return data;
  },
  delete: async (id) => {
    const { error } = await supabase.from("payments").delete().eq("id", id);
    if (error) throw error;
  },
};

// ── EXPENSES ──────────────────────────────────────────────────
export const expensesApi = {
  getAll: async () => {
    const { data, error } = await supabase
      .from("expenses").select("*").order("date", { ascending: false });
    if (error) throw error;
    return data;
  },
  create: async (payload) => {
    const { data: { user } } = await supabase.auth.getUser();
    const { data, error } = await supabase
      .from("expenses").insert({ ...payload, user_id: user.id }).select().single();
    if (error) throw error;
    return data;
  },
  update: async (id, payload) => {
    const { data, error } = await supabase
      .from("expenses").update(payload).eq("id", id).select().single();
    if (error) throw error;
    return data;
  },
  delete: async (id) => {
    const { error } = await supabase.from("expenses").delete().eq("id", id);
    if (error) throw error;
  },
};

// ── EMPLOYEES ─────────────────────────────────────────────────
export const employeesApi = {
  getAll: async () => {
    const { data, error } = await supabase
      .from("employees").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
  create: async (payload) => {
    const { data: { user } } = await supabase.auth.getUser();
    const { data, error } = await supabase
      .from("employees").insert({ ...payload, user_id: user.id }).select().single();
    if (error) throw error;
    return data;
  },
  update: async (id, payload) => {
    const { data, error } = await supabase
      .from("employees").update(payload).eq("id", id).select().single();
    if (error) throw error;
    return data;
  },
  delete: async (id) => {
    const { error } = await supabase.from("employees").delete().eq("id", id);
    if (error) throw error;
  },
};
