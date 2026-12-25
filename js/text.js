
  const text = "Alaa Hosni"; 
  const typingElement = document.querySelector(".typing-text");

  let index = 0;
  let isDeleting = false;

  function type() {
    if (!typingElement) return;

    if (!isDeleting) {
      typingElement.textContent = text.slice(0, index++);
      if (index > text.length) {
        isDeleting = true;
        setTimeout(type, 1000); 
        return;
      }
    } else {
      typingElement.textContent = text.slice(0, --index);
      if (index === 0) {
        isDeleting = false;
      }
    }
    setTimeout(type, isDeleting ? 100 : 200);
  }

  type();

