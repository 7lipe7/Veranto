import Swal from 'sweetalert2'

export const showAlert = {
  success: (title: string, text?: string) =>
    Swal.fire({
      icon: 'success',
      title,
      text,
      confirmButtonText: 'OK',
      confirmButtonColor: '#ff9900',
    }),

  error: (title: string, text?: string) =>
    Swal.fire({
      icon: 'error',
      title,
      text,
      confirmButtonText: 'OK',
      confirmButtonColor: '#dc2626',
    }),

  warning: (title: string, text?: string) =>
    Swal.fire({
      icon: 'warning',
      title,
      text,
      confirmButtonText: 'OK',
      confirmButtonColor: '#ff9900',
    }),

  info: (title: string, text?: string) =>
    Swal.fire({
      icon: 'info',
      title,
      text,
      confirmButtonText: 'OK',
      confirmButtonColor: '#ff9900',
    }),

  confirm: (title: string, text?: string) =>
    Swal.fire({
      icon: 'question',
      title,
      text,
      showCancelButton: true,
      confirmButtonText: 'Sim',
      cancelButtonText: 'Não',
      confirmButtonColor: '#ff9900',
      cancelButtonColor: '#6b7280',
    }).then((result) => result.isConfirmed),
}
