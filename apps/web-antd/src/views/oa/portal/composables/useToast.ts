import { ref } from 'vue';

const message = ref('');
const visible = ref(false);
let timer: number | undefined;

export function useToast() {
  function toast(msg: string) {
    message.value = msg;
    visible.value = true;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      visible.value = false;
    }, 2200);
  }

  return { message, toast, visible };
}
