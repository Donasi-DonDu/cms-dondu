/**
 * Dilempar saat penghapusan kategori ditolak karena kategori masih
 * dirujuk (dipakai oleh item/campaign). Meniru 422 dari API
 * `DELETE /admin/categories/{id}`: kategori yang sudah terpasang
 * ke objek lain tidak boleh dihapus.
 */
export class CategoryDeletionError extends Error {
  readonly status = 422

  constructor(message: string) {
    super(message)
    this.name = 'CategoryDeletionError'
  }
}
