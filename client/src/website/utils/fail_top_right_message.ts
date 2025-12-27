import Swal from 'sweetalert2';

function Fail_top_right_message(msg: string) {
  Swal.fire({
    toast: true,
    position: 'top-end',
    icon: 'error', // ✅ corrected from 'fail'
    title: msg,
    showConfirmButton: false,
    showCloseButton: true, // ✅ Add close button 
    timer: 3000,
    timerProgressBar: true,
    customClass: {
      popup: 'swal2-toast',
    },
    didOpen: (toast) => {
      toast.addEventListener('mouseenter', Swal.stopTimer);
      toast.addEventListener('mouseleave', Swal.resumeTimer);
    },
  });
}

export default Fail_top_right_message;
