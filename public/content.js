// Site content. This is the only file (plus photos/) that changes per recipient.
// Everything here is SAMPLE content: replace every "Insert …" placeholder and the sample texts.
//
// Photos go in the photos/ folder and are referenced as "photos/<file>" (jpg, png or svg).
// Day types: photo, reason, coupon, quiz, song, letter (day 25 only).
// Any day can also carry an optional `photo`.
// A blank line inside `text` starts a new paragraph.
//
// Preview every day locally by opening index.html#preview (unlocks all doors).

window.SITE = {
  name: 'Insert name', // recipient
  from: 'Insert your name', // giver: signs the letter and appears in the footer
  year: 2026, // doors unlock on 1–25 December of this year
  together: '2023-09-01', // anniversary (YYYY-MM-DD), drives the "days together" counters
  heroNote: 'Insert a short note, e.g. “Together since …”',

  song: {
    // Background song, starts when she taps "Άνοιξέ το".
    // Paste ONE link. YouTube plays the full song for everyone;
    // Spotify plays it in full only if she is logged in (30s preview otherwise).
    // With no link, the player shows search links instead.
    title: 'Insert song title',
    artist: 'Insert artist',
    youtube: '',
    spotify: '',
  },

  days: {
    1: {
      type: 'photo',
      title: 'Η αρχή μας',
      photo: 'photos/day01.svg',
      text: '24 κουτάκια κι ένα γράμμα μέχρι τα Χριστούγεννα, ένα κάθε μέρα.\n\nΞεκινάμε από εκεί που ξεκινήσαμε κι εμείς.',
    },
    2: {
      type: 'reason',
      title: 'Λόγος #1 που σ’ αγαπώ',
      text: 'Το γέλιο σου. Φτιάχνει κάθε μέρα μου.',
    },
    3: {
      type: 'photo',
      title: 'Το πρώτο μας ταξίδι',
      photo: 'photos/day03.svg',
      text: 'Χαθήκαμε τρεις φορές και δεν μας ένοιαξε καθόλου.',
    },
    4: {
      type: 'coupon',
      title: 'Βραδιά ταινίας',
      text: 'Εσύ διαλέγεις ταινία, εγώ φέρνω κουβέρτα και σνακ.',
    },
    5: {
      type: 'photo',
      title: 'Τα γενέθλιά σου',
      photo: 'photos/day05.svg',
      text: 'Κοίτα πόσο όμορφη ήσουν.',
    },
    6: {
      type: 'quiz',
      title: 'Κουίζ!',
      question: 'Ποια μέρα είναι η επέτειός μας;',
      options: ['1 Αυγούστου', '1 Σεπτεμβρίου', '1 Οκτωβρίου'],
      answer: 1,
      reveal: '1η Σεπτεμβρίου!',
    },
    7: {
      type: 'reason',
      title: 'Λόγος #2 που σ’ αγαπώ',
      photo: 'photos/day07.svg',
      text: 'Γιατί μαζί σου μπορώ να είμαι ακριβώς ο εαυτός μου.',
    },
    8: {
      type: 'photo',
      title: 'Εκείνη η συναυλία',
      photo: 'photos/day08.svg',
      text: 'Φωνάζαμε όλα τα τραγούδια και την άλλη μέρα δεν είχαμε φωνή.',
    },
    9: {
      type: 'coupon',
      title: 'Πρωινό στο κρεβάτι',
      text: 'Καφές και κάτι γλυκό, χωρίς να χρειαστεί να σηκωθείς.',
    },
    10: {
      type: 'photo',
      title: 'Καλοκαίρι',
      photo: 'photos/day10.svg',
      text: 'Θάλασσα, ήλιος και εμείς. Φέτος πάμε πάλι;',
    },
    11: {
      type: 'reason',
      title: 'Λόγος #3 που σ’ αγαπώ',
      text: 'Γιατί μαζί σου και το πιο απλό βράδυ στο σπίτι είναι ωραίο.',
    },
    12: {
      type: 'song',
      title: 'Το τραγούδι μας',
      // Optional: a different song for this card only, e.g.
      // song: { title: '…', artist: '…', youtube: 'https://www.youtube.com/watch?v=…' },
      text: 'Πάτα play.',
    },
    13: {
      type: 'photo',
      title: 'Σαββατοκύριακο στο βουνό',
      photo: 'photos/day13.svg',
      text: 'Κρύο έξω, τζάκι μέσα. Τέλειο διήμερο.',
    },
    14: {
      type: 'quiz',
      title: 'Κουίζ!',
      question: 'Ποιο είναι το τραγούδι μας;',
      options: ['Insert wrong answer', 'Insert song title', 'Insert wrong answer'],
      answer: 1,
      reveal: 'Σωστά 🎶 Πάτα το ♪ κάτω δεξιά για να το ακούσεις.',
    },
    15: {
      type: 'reason',
      title: 'Λόγος #4 που σ’ αγαπώ',
      text: 'Γιατί με στηρίζεις πάντα, ακόμα κι όταν δεν το ζητάω.',
    },
    16: {
      type: 'photo',
      title: 'Περήφανος για σένα',
      photo: 'photos/day16.svg',
      text: 'Τη μέρα που τα κατάφερες. Ήθελα να το λέω σε όλους.',
    },
    17: {
      type: 'coupon',
      title: 'Ραντεβού-έκπληξη',
      text: 'Το οργανώνω εγώ από την αρχή μέχρι το τέλος. Εσύ διαλέγεις μόνο πότε.',
    },
    18: {
      type: 'photo',
      title: 'Βόλτα στην πόλη',
      photo: 'photos/day18.svg',
      text: 'Περπατήσαμε όλη τη μέρα και δεν κουραστήκαμε στιγμή.',
    },
    19: {
      type: 'reason',
      title: 'Λόγος #5 που σ’ αγαπώ',
      text: 'Γιατί σε σένα θέλω να πω πρώτα κάθε νέο, καλό ή κακό.',
    },
    20: {
      type: 'quiz',
      title: 'Κουίζ!',
      // Days from `together` to 20 December of `year`. Recalculate if you change either.
      question: 'Πόσες μέρες είμαστε μαζί σήμερα, 20 Δεκεμβρίου;',
      options: ['1.106', '1.206', '1.306'],
      answer: 1,
      reveal: '1.206 μέρες από την 1η Σεπτεμβρίου 2023.',
    },
    21: {
      type: 'photo',
      title: 'Μια χαλαρή μέρα',
      photo: 'photos/day21.svg',
      text: 'Καμία έγνοια, κανένα πρόγραμμα. Θέλω κι άλλες τέτοιες.',
    },
    22: {
      type: 'coupon',
      title: 'Μασάζ',
      photo: 'photos/day22.svg',
      text: 'Μισή ώρα, όποτε το χρειαστείς.',
    },
    23: {
      type: 'reason',
      title: 'Λόγος #6 που σ’ αγαπώ',
      text: 'Γιατί κάθε μέρα μαζί σου είναι καλύτερη από την προηγούμενη.',
    },
    24: {
      type: 'photo',
      title: 'Παραμονή Χριστουγέννων',
      photo: 'photos/day24.svg',
      text: 'Τα πρώτα μας Χριστούγεννα μαζί.\n\nΑύριο ανοίγει το τελευταίο κουτάκι. Καληνύχτα 🎄',
    },
    25: {
      type: 'letter',
      title: 'Καλά Χριστούγεννα',
      text: `Αγάπη μου,

[Εδώ γράφεις το γράμμα με δικά σου λόγια: μια ανάμνηση, κάτι που δεν έχεις πει ποτέ, τι θέλεις για τη νέα χρονιά.]

Καλά Χριστούγεννα. Σ’ αγαπώ.`,
    },
  },
};
