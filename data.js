"use strict";

const creditLimit = 8;

const courses = [
  {
    code: "UX301", name: "Rekayasa Interaksi", credits: 3, theme: "interaction", icon: "layers",
    sections: [
      { id: "A", day: "Senin", start: "08.00", end: "09.40", seats: 12, lecturer: "Nadia Pratama" },
      { id: "B", day: "Selasa", start: "10.00", end: "11.40", seats: 6, lecturer: "Reza Mahendra" },
    ],
  },
  {
    code: "UX302", name: "Analisis Data", credits: 3, theme: "analysis", icon: "chart",
    sections: [
      { id: "A", day: "Senin", start: "09.00", end: "10.40", seats: 8, lecturer: "Mira Anindya" },
      { id: "B", day: "Rabu", start: "13.00", end: "14.40", seats: 10, lecturer: "Dimas Saputra" },
    ],
  },
  {
    code: "UX303", name: "Etika Profesi", credits: 2, theme: "ethics", icon: "book",
    sections: [
      { id: "A", day: "Kamis", start: "08.00", end: "09.40", seats: 0, lecturer: "Luna Ramadhani" },
      { id: "B", day: null, start: null, end: null, seats: 14, lecturer: "Belum ditetapkan" },
    ],
  },
  {
    code: "UX304", name: "Desain Produk Digital", credits: 3, theme: "product", icon: "design",
    sections: [
      { id: "A", day: "Senin", start: "09.40", end: "11.20", seats: 9, lecturer: "Salma Wiratama" },
      { id: "B", day: "Jumat", start: "08.00", end: "09.40", seats: 5, lecturer: "Fajar Adinata" },
    ],
  },
];
