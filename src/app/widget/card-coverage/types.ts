export interface BankOption { id: string; name: string }
export interface CardOption  { slug: string; name: string; bankId: string; bankName: string; network: string | null; imageUrl: string | null }
