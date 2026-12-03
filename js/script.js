
"use strict";

/* =========================================
   JEJAK KEBAIKAN
   JAVASCRIPT UTAMA
   Green Soft Glassmorphism
========================================= */

/**
 * @typedef {Object} Message
 * @property {string|number} id
 * @property {string} nama
 * @property {string} kategori
 * @property {string} isi
 * @property {string} tanggal
 * @property {string=} ownerId
 */

/**
 * @typedef {"Semangat"|"Terima Kasih"|"Harapan"} Category
 */

/* =========================================
   PROGRAM UTAMA
========================================= */

document.addEventListener("DOMContentLoaded", function () {

  /* =====================================
     1. KONFIGURASI
  ===================================== */

  const STORAGE_KEY = "jejakKebaikan";
  const OWNER_KEY = "jejakKebaikanOwner";

  /** @type {Category[]} */
  const CATEGORIES = [
    "Semangat",
    "Terima Kasih",
    "Harapan"
  ];

  /* =====================================
     2. MENGAMBIL ELEMEN HTML
  ===================================== */

  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  const messagesList = document.getElementById("messagesList");

  const totalMessages = document.getElementById("totalMessages");
  const totalSemangat = document.getElementById("totalSemangat");
  const totalTerimaKasih = document.getElementById("totalTerimaKasih");
  const totalHarapan = document.getElementById("totalHarapan");

  /** @type {NodeListOf<HTMLButtonElement>} */
  const filterButtons = document.querySelectorAll(".filter-btn");

  /** @type {HTMLFormElement|null} */
  const goodnessForm = document.getElementById("goodnessForm");

  /** @type {HTMLInputElement|null} */
  const namaInput = document.getElementById("namaPengirim");

  /** @type {HTMLSelectElement|null} */
  const kategoriInput = document.getElementById("kategoriPesan");

  /** @type {HTMLTextAreaElement|null} */
  const isiInput = document.getElementById("isiPesan");

  const formStatus = document.getElementById("formStatus");

  const clearButton = document.getElementById("clearMessages");
  const shareButton = document.getElementById("shareWebsite");

  const quoteText = document.getElementById("quoteText");
  const quoteAuthor = document.getElementById("quoteAuthor");

  /** @type {string} */
  let activeCategory = "Semua";

  /* =====================================
     3. FUNGSI IDENTITAS PEMILIK
  ===================================== */

  /**
   * Mengambil atau membuat ID pemilik lokal.
   * @returns {string}
   */
  function getOwnerId() {
    let ownerId = null;

    try {
      ownerId = localStorage.getItem(OWNER_KEY);

      if (!ownerId) {
        if (
          window.crypto &&
          typeof window.crypto.randomUUID === "function"
        ) {
          ownerId = window.crypto.randomUUID();
        } else {
          ownerId =
            "owner-" +
            Date.now().toString(36) +
            "-" +
            Math.random().toString(36).slice(2);
        }

        localStorage.setItem(OWNER_KEY, ownerId);
      }
    } catch (error) {
      console.error("Gagal membaca identitas pemilik:", error);

      ownerId = "temporary-" + Date.now();
    }

    return ownerId;
  }

  /* =====================================
     4. VALIDASI PESAN
  ===================================== */

  /**
   * Memeriksa apakah data merupakan pesan yang valid.
   * @param {unknown} message
   * @returns {message is Message}
   */
  function isValidMessage(message) {
    if (
      message === null ||
      typeof message !== "object"
    ) {
      return false;
    }

    const item = /** @type {Record<string, unknown>} */ (message);

    return (
      (typeof item.id === "string" ||
        typeof item.id === "number") &&
      typeof item.nama === "string" &&
      typeof item.kategori === "string" &&
      typeof item.isi === "string" &&
      typeof item.tanggal === "string" &&
      CATEGORIES.includes(/** @type {Category} */ (item.kategori)) &&
      (item.ownerId === undefined ||
        typeof item.ownerId === "string")
    );
  }

  /* =====================================
     5. MENGAMBIL DATA PESAN
  ===================================== */

  /**
   * Mengambil seluruh pesan dari localStorage.
   * @returns {Message[]}
   */
  function getMessages() {
    try {
      const storedData = localStorage.getItem(STORAGE_KEY);

      if (!storedData) {
        return [];
      }

      /** @type {unknown} */
      const parsedData = JSON.parse(storedData);

      if (!Array.isArray(parsedData)) {
        return [];
      }

      return parsedData.filter(isValidMessage);

    } catch (error) {
      console.error("Gagal membaca pesan:", error);
      return [];
    }
  }

  /* =====================================
     6. MENYIMPAN DATA PESAN
  ===================================== */

  /**
   * Menyimpan daftar pesan.
   * @param {Message[]} messages
   * @returns {boolean}
   */
  function saveMessages(messages) {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(messages)
      );

      return true;

    } catch (error) {
      console.error("Gagal menyimpan pesan:", error);

      alert(
        "Pesan belum berhasil disimpan. Periksa ruang penyimpanan browser."
      );

      return false;
    }
  }

  /* =====================================
     7. MEMBUAT ID PESAN
  ===================================== */

  /**
   * Membuat ID pesan yang unik.
   * @param {Message[]} messages
   * @returns {string}
   */
  function createMessageId(messages) {
    let id;

    do {
      if (
        window.crypto &&
        typeof window.crypto.randomUUID === "function"
      ) {
        id = window.crypto.randomUUID();
      } else {
        id =
          Date.now().toString(36) +
          Math.random().toString(36).slice(2);
      }

    } while (
      messages.some(function (message) {
        return String(message.id) === String(id);
      })
    );

    return id;
  }

  /* =====================================
     8. STATUS FORM
  ===================================== */

  /**
   * Menampilkan status formulir.
   * @param {string} message
   * @param {string} type
   * @returns {void}
   */
  function showStatus(message, type) {
    if (!formStatus) {
      return;
    }

    formStatus.textContent = message;

    formStatus.classList.remove(
      "success",
      "error",
      "info"
    );

    if (type) {
      formStatus.classList.add(type);
    }
  }

  /* =====================================
     9. FORMAT TANGGAL
  ===================================== */

  /**
   * Mengubah tanggal menjadi format Indonesia.
   * @param {string} dateString
   * @returns {string}
   */
  function formatDate(dateString) {
    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
      return "Tanggal tidak diketahui";
    }

    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }

  /* =====================================
     10. MEMBUAT TAMPILAN PESAN
  ===================================== */

  /**
   * Membuat kartu pesan.
   * @param {Message} message
   * @returns {HTMLElement}
   */
  function createMessageElement(message) {
    const currentOwner = getOwnerId();

    const isOwner =
      Boolean(message.ownerId) &&
      message.ownerId === currentOwner;

    const card = document.createElement("article");
    card.className = "message-card";

    const header = document.createElement("div");
    header.className = "message-header";

    const name = document.createElement("h3");
    name.className = "message-name";
    name.textContent = message.nama;

    const category = document.createElement("span");
    category.className = "message-category";
    category.textContent = message.kategori;

    header.appendChild(name);
    header.appendChild(category);

    const content = document.createElement("p");
    content.className = "message-text";
    content.textContent = message.isi;

    const date = document.createElement("span");
    date.className = "message-date";
    date.textContent = formatDate(message.tanggal);

    card.appendChild(header);
    card.appendChild(content);
    card.appendChild(date);

    if (isOwner) {
      const actions = document.createElement("div");
      actions.className = "message-actions";

      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.className = "message-edit-btn";
      editButton.textContent = "Edit";

      editButton.addEventListener("click", function () {
        editMessage(message.id);
      });

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "message-delete-btn";
      deleteButton.textContent = "Hapus";

      deleteButton.addEventListener("click", function () {
        deleteMessage(message.id);
      });

      actions.appendChild(editButton);
      actions.appendChild(deleteButton);

      card.appendChild(actions);
    }

    return card;
  }

  /* =====================================
     11. MENAMPILKAN PESAN
  ===================================== */

  function renderMessages() {
    if (!messagesList) {
      updateStatistics();
      return;
    }

    const messages = getMessages();

    messagesList.innerHTML = "";

    const filteredMessages = messages.filter(
      function (message) {
        return (
          activeCategory === "Semua" ||
          message.kategori === activeCategory
        );
      }
    );

    if (filteredMessages.length === 0) {
      const emptyMessage = document.createElement("div");

      emptyMessage.className = "empty-message";

      emptyMessage.textContent =
        activeCategory === "Semua"
          ? "Belum ada pesan kebaikan. Jadilah yang pertama berbagi pesan positif! 💚"
          : "Belum ada pesan dalam kategori ini.";

      messagesList.appendChild(emptyMessage);

    } else {
      filteredMessages.forEach(function (message) {
        messagesList.appendChild(
          createMessageElement(message)
        );
      });
    }

    updateStatistics();
  }

  /* =====================================
     12. STATISTIK PESAN
  ===================================== */

  function updateStatistics() {
    const messages = getMessages();

    const semangatCount = messages.filter(
      function (message) {
        return message.kategori === "Semangat";
      }
    ).length;

    const terimaKasihCount = messages.filter(
      function (message) {
        return message.kategori === "Terima Kasih";
      }
    ).length;

    const harapanCount = messages.filter(
      function (message) {
        return message.kategori === "Harapan";
      }
    ).length;

    if (totalMessages) {
      totalMessages.textContent = String(messages.length);
    }

    if (totalSemangat) {
      totalSemangat.textContent = String(semangatCount);
    }

    if (totalTerimaKasih) {
      totalTerimaKasih.textContent = String(terimaKasihCount);
    }

    if (totalHarapan) {
      totalHarapan.textContent = String(harapanCount);
    }
  }

  /* =====================================
     13. FILTER KATEGORI
  ===================================== */

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      activeCategory =
        button.dataset.category || "Semua";

      filterButtons.forEach(function (item) {
        item.classList.remove("active");
      });

      button.classList.add("active");

      renderMessages();
    });
  });

  /* =====================================
     14. EDIT PESAN MILIK SENDIRI
  ===================================== */

  /**
   * Mengedit pesan milik pemilik lokal.
   * @param {string|number} messageId
   * @returns {void}
   */
  function editMessage(messageId) {
    const messages = getMessages();
    const currentOwner = getOwnerId();

    const messageIndex = messages.findIndex(
      function (message) {
        return String(message.id) === String(messageId);
      }
    );

    if (messageIndex === -1) {
      alert("Pesan tidak ditemukan.");
      return;
    }

    const message = messages[messageIndex];

    if (
      !message.ownerId ||
      message.ownerId !== currentOwner
    ) {
      alert("Kamu hanya dapat mengedit pesan milikmu sendiri.");
      return;
    }

    const newName = window.prompt(
      "Ubah nama pengirim:",
      message.nama
    );

    if (newName === null) {
      return;
    }

    const trimmedName = newName.trim();

    if (!trimmedName || trimmedName.length > 50) {
      alert("Nama harus diisi dan maksimal 50 karakter.");
      return;
    }

    const newCategory = window.prompt(
      "Pilih kategori:\n1. Semangat\n2. Terima Kasih\n3. Harapan",
      message.kategori
    );

    if (newCategory === null) {
      return;
    }

    const trimmedCategory = newCategory.trim();

    if (!CATEGORIES.includes(/** @type {Category} */ (trimmedCategory))) {
      alert(
        "Kategori tidak valid. Gunakan Semangat, Terima Kasih, atau Harapan."
      );
      return;
    }

    const newContent = window.prompt(
      "Ubah isi pesan:",
      message.isi
    );

    if (newContent === null) {
      return;
    }

    const trimmedContent = newContent.trim();

    if (!trimmedContent || trimmedContent.length > 500) {
      alert("Isi pesan harus diisi dan maksimal 500 karakter.");
      return;
    }

    messages[messageIndex] = {
      ...message,
      nama: trimmedName,
      kategori: /** @type {Category} */ (trimmedCategory),
      isi: trimmedContent
    };

    if (saveMessages(messages)) {
      renderMessages();
      alert("Pesan berhasil diperbarui.");
    }
  }

  /* =====================================
     15. HAPUS SATU PESAN MILIK SENDIRI
  ===================================== */

  /**
   * Menghapus satu pesan milik pemilik lokal.
   * @param {string|number} messageId
   * @returns {void}
   */
  function deleteMessage(messageId) {
    const messages = getMessages();
    const currentOwner = getOwnerId();

    const message = messages.find(
      function (item) {
        return String(item.id) === String(messageId);
      }
    );

    if (!message) {
      alert("Pesan tidak ditemukan.");
      return;
    }

    if (
      !message.ownerId ||
      message.ownerId !== currentOwner
    ) {
      alert("Kamu hanya dapat menghapus pesan milikmu sendiri.");
      return;
    }

    const confirmed = window.confirm(
      "Apakah kamu yakin ingin menghapus pesan ini?"
    );

    if (!confirmed) {
      return;
    }

    const updatedMessages = messages.filter(
      function (item) {
        return String(item.id) !== String(messageId);
      }
    );

    if (saveMessages(updatedMessages)) {
      renderMessages();
      alert("Pesan berhasil dihapus.");
    }
  }

  /* =====================================
     16. FORM KIRIM PESAN
  ===================================== */

  if (goodnessForm) {
    goodnessForm.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!namaInput || !kategoriInput || !isiInput) {
        showStatus(
          "Elemen formulir tidak ditemukan. Periksa kembali HTML.",
          "error"
        );
        return;
      }

      const nama = namaInput.value.trim();
      const kategori = kategoriInput.value.trim();
      const isi = isiInput.value.trim();

      if (!nama || !kategori || !isi) {
        showStatus(
          "Mohon lengkapi semua kolom terlebih dahulu.",
          "error"
        );
        return;
      }

      if (nama.length > 50) {
        showStatus(
          "Nama maksimal 50 karakter.",
          "error"
        );
        return;
      }

      if (!CATEGORIES.includes(/** @type {Category} */ (kategori))) {
        showStatus(
          "Silakan pilih kategori yang tersedia.",
          "error"
        );
        return;
      }

      if (isi.length > 500) {
        showStatus(
          "Isi pesan maksimal 500 karakter.",
          "error"
        );
        return;
      }

      const messages = getMessages();

      /** @type {Message} */
      const newMessage = {
        id: createMessageId(messages),
        nama: nama,
        kategori: kategori,
        isi: isi,
        tanggal: new Date().toISOString(),
        ownerId: getOwnerId()
      };

      messages.unshift(newMessage);

      if (!saveMessages(messages)) {
        showStatus(
          "Pesan gagal disimpan. Silakan coba kembali.",
          "error"
        );
        return;
      }

      showStatus(
        "Pesan berhasil dikirim. Terima kasih sudah berbagi kebaikan! 💚",
        "success"
      );

      goodnessForm.reset();

      window.setTimeout(function () {
        window.location.href = "index.html#pesan";
      }, 900);
    });

    goodnessForm.addEventListener("reset", function () {
      if (formStatus) {
        formStatus.textContent = "";

        formStatus.classList.remove(
          "success",
          "error",
          "info"
        );
      }
    });
  }

  /* =====================================
     17. TOMBOL KOSONGKAN SEMUA PESAN
     Tidak menghapus pesan secara massal.
  ===================================== */

  if (clearButton) {
    clearButton.addEventListener("click", function () {
      alert(
        "Untuk menjaga pesan pengguna lain, penghapusan dilakukan satu per satu melalui tombol Hapus pada pesan milikmu."
      );
    });
  }

  /* =====================================
     18. KUTIPAN INSPIRASI BERGANTI
  ===================================== */

  const quotes = [
    {
      text: "Kebaikan kecil yang dilakukan dengan tulus dapat membawa kebahagiaan besar.",
      author: "Jejak Kebaikan"
    },
    {
      text: "Jangan menunggu kesempatan untuk berbuat baik. Mulailah dari hal sederhana.",
      author: "Pesan Inspirasi"
    },
    {
      text: "Satu pesan positif dapat menjadi semangat baru bagi seseorang.",
      author: "Jejak Kebaikan"
    },
    {
      text: "Berbagi kebaikan tidak membuat kita kehilangan apa pun.",
      author: "Pesan Inspirasi"
    },
    {
      text: "Jadikan hari ini kesempatan untuk menyebarkan hal baik.",
      author: "Jejak Kebaikan"
    }
  ];

  let currentQuote = 0;

  /**
   * Mengganti kutipan inspirasi.
   * @returns {void}
   */
  function changeQuote() {
    if (!quoteText || !quoteAuthor) {
      return;
    }

    currentQuote = (currentQuote + 1) % quotes.length;

    quoteText.textContent = quotes[currentQuote].text;
    quoteAuthor.textContent = quotes[currentQuote].author;
  }

  if (quoteText && quoteAuthor) {
    quoteText.textContent = quotes[0].text;
    quoteAuthor.textContent = quotes[0].author;

    window.setInterval(changeQuote, 5000);
  }

  /* =====================================
     19. BAGIKAN LINK WEBSITE
  ===================================== */

  if (shareButton) {
    shareButton.addEventListener("click", async function () {
      const websiteUrl =
        window.location.origin +
        window.location.pathname.replace(
          /form\.html$/,
          "index.html"
        );

      const shareData = {
        title: "JEJAK KEBAIKAN",
        text: "Yuk, sebarkan pesan positif dan kebaikan bersama JEJAK KEBAIKAN 💚",
        url: websiteUrl
      };

      if (navigator.share) {
        try {
          await navigator.share(shareData);
          return;

        } catch (error) {
          if (
            error instanceof Error &&
            error.name === "AbortError"
          ) {
            return;
          }

          console.error("Gagal membagikan link:", error);
        }
      }

      try {
        if (
          navigator.clipboard &&
          window.isSecureContext
        ) {
          await navigator.clipboard.writeText(websiteUrl);

          alert("Link website berhasil disalin!");
          return;
        }

      } catch (error) {
        console.error("Gagal menyalin link:", error);
      }

      window.prompt(
        "Salin link website berikut:",
        websiteUrl
      );
    });
  }

  /* =====================================
     20. MENU NAVIGASI MOBILE
  ===================================== */

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", function () {
      const isOpen = navLinks.classList.toggle("active");

      menuToggle.setAttribute(
        "aria-expanded",
        String(isOpen)
      );
    });

    const navItems = navLinks.querySelectorAll("a");

    navItems.forEach(function (link) {
      link.addEventListener("click", function () {
        navLinks.classList.remove("active");

        menuToggle.setAttribute(
          "aria-expanded",
          "false"
        );
      });
    });
  }

  /* =====================================
     21. PERUBAHAN DATA DARI TAB LAIN
  ===================================== */

  window.addEventListener("storage", function (event) {
    if (event.key === STORAGE_KEY) {
      renderMessages();
    }
  });

  /* =====================================
     22. TAMPILKAN DATA AWAL
  ===================================== */

  renderMessages();
  updateStatistics();

});
