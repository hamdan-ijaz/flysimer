export function formatUser(user) {
  return {
    id: Number(user.id),
    name: user.name,
    email: user.email,
    whatsapp_number: user.whatsapp_number,
    provider: user.provider,
    avatar_url: user.avatar_url,
    is_admin: !!user.is_admin,
    two_factor_enabled: !!user.two_factor_enabled,
  }
}
