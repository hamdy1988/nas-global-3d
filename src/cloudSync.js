import { supabase } from './supabaseClient';

export async function syncTenantToCloud(tenant) {
  if (!supabase || !tenant?.id) return false;
  const { error } = await supabase.from('saas_tenants').upsert({
    id: tenant.id,
    company: tenant.company,
    email: tenant.email,
    industry: tenant.industry,
    vat: tenant.vat,
    plan: tenant.plan,
    status: tenant.status
  });
  return !error;
}

export async function fetchAllTenantsFromCloud() {
  if (!supabase) return null;
  const { data, error } = await supabase.from('saas_tenants').select('*').order('created_at', { ascending: false });
  return error ? null : data;
}
