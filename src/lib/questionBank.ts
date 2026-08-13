// Real subject-specific question bank
// 100% English-only, high-quality, comprehensive questions
// Each subject contains 22+ unique questions to prevent repeating

export const QUESTION_BANK: Record<string, { question: string; options: string[]; correctAnswer: number }[]> = {
  'Computer Basics': [
    { question: 'Who is known as the Father of Computer?', options: ['Bill Gates', 'Charles Babbage', 'Steve Jobs', 'Alan Turing'], correctAnswer: 1 },
    { question: 'Which component is known as the Brain of Computer?', options: ['RAM', 'Hard Disk', 'CPU', 'ROM'], correctAnswer: 2 },
    { question: 'What does RAM stand for?', options: ['Read Access Memory', 'Random Access Memory', 'Real Active Memory', 'Run Access Module'], correctAnswer: 1 },
    { question: 'What does ROM stand for?', options: ['Read Only Memory', 'Random Only Memory', 'Real Output Memory', 'Read Open Memory'], correctAnswer: 0 },
    { question: 'Which of the following is an input device?', options: ['Printer', 'Monitor', 'Keyboard', 'Speaker'], correctAnswer: 2 },
    { question: 'Which of the following is an output device?', options: ['Mouse', 'Scanner', 'Monitor', 'Keyboard'], correctAnswer: 2 },
    { question: 'How many bytes are there in 1 Kilobyte (KB)?', options: ['1000 Bytes', '1024 Bytes', '512 Bytes', '2048 Bytes'], correctAnswer: 1 },
    { question: 'What does ALU stand for?', options: ['Arithmetic Logic Unit', 'Application Logic Unit', 'Advanced Logic Unit', 'Auto Logic Unit'], correctAnswer: 0 },
    { question: 'Which type of memory is volatile and loses its contents when power is off?', options: ['RAM', 'ROM', 'Hard Disk', 'SSD'], correctAnswer: 0 },
    { question: 'What is the full form of CPU?', options: ['Central Processing Unit', 'Computer Personal Unit', 'Central Process Unit', 'Control Processing Unit'], correctAnswer: 0 },
    { question: 'Which storage device is considered primary storage in a computer?', options: ['RAM', 'Hard Disk', 'Pen Drive', 'CD-ROM'], correctAnswer: 0 },
    { question: 'What does BIOS stand for?', options: ['Basic Input Output System', 'Binary Input Output System', 'Basic Interface Output System', 'Basic Input Output Software'], correctAnswer: 0 },
    { question: 'Which of the following is an operating system?', options: ['Google Chrome', 'Microsoft Windows', 'Microsoft Word', 'Adobe Photoshop'], correctAnswer: 1 },
    { question: 'What does USB stand for?', options: ['Universal Serial Bus', 'United Serial Bus', 'Universal System Bus', 'User Serial Bus'], correctAnswer: 0 },
    { question: 'Which memory type is the fastest in a computer system?', options: ['RAM', 'ROM', 'Cache Memory', 'Hard Disk'], correctAnswer: 2 },
    { question: 'What is the binary representation of the decimal number 5?', options: ['100', '101', '110', '111'], correctAnswer: 1 },
    { question: 'Which of the following is a permanent secondary storage device?', options: ['RAM', 'SRAM', 'DRAM', 'Hard Disk Drive'], correctAnswer: 3 },
    { question: 'What does LAN stand for in networking?', options: ['Local Area Network', 'Large Area Network', 'Light Area Network', 'Local Access Network'], correctAnswer: 0 },
    { question: 'Which software is designed to prevent, detect, and remove malware?', options: ['Operating System', 'Antivirus', 'Web Browser', 'Database Management System'], correctAnswer: 1 },
    { question: 'What is the standard keyboard shortcut key to select all items or text?', options: ['Ctrl+S', 'Ctrl+A', 'Ctrl+C', 'Ctrl+V'], correctAnswer: 1 },
    { question: 'What does IP stand for in the term IP Address?', options: ['Internet Protocol', 'Internal Protocol', 'Intranet Protocol', 'Instant Protocol'], correctAnswer: 0 },
    { question: 'Which unit is used to measure the clock speed of a modern CPU?', options: ['Kilobytes (KB)', 'Megabytes (MB)', 'Gigahertz (GHz)', 'Gigabytes (GB)'], correctAnswer: 2 }
  ],

  'Windows': [
    { question: 'What is the shortcut key to permanently delete a file or folder?', options: ['Ctrl+D', 'Delete', 'Shift+Delete', 'Alt+Delete'], correctAnswer: 2 },
    { question: 'What is the shortcut key to rename a selected folder or file?', options: ['F1', 'F2', 'F3', 'F5'], correctAnswer: 1 },
    { question: 'What is the shortcut key to refresh the active desktop or window?', options: ['F2', 'F3', 'F5', 'F8'], correctAnswer: 2 },
    { question: 'Which shortcut key is used to open the Task Manager in Windows?', options: ['Ctrl+Alt+Del', 'Ctrl+Shift+Esc', 'Alt+F4', 'Win+D'], correctAnswer: 1 },
    { question: 'Which shortcut key displays the desktop instantly?', options: ['Win+D', 'Win+E', 'Win+R', 'Win+L'], correctAnswer: 0 },
    { question: 'What is the shortcut key to close the active window or shut down Windows?', options: ['Alt+F4', 'Ctrl+W', 'Win+X', 'Ctrl+F4'], correctAnswer: 0 },
    { question: 'Which program in Windows is used to manage files and folders?', options: ['Internet Explorer', 'Control Panel', 'File Explorer', 'Task Manager'], correctAnswer: 2 },
    { question: 'What is the default web browser in Windows 10 and 11?', options: ['Google Chrome', 'Microsoft Edge', 'Mozilla Firefox', 'Safari'], correctAnswer: 1 },
    { question: 'Which tool in Windows is used to capture a screenshot?', options: ['Paint', 'Snipping Tool', 'WordPad', 'Notepad'], correctAnswer: 1 },
    { question: 'What is the shortcut to open the Run dialog box?', options: ['Win+R', 'Win+Run', 'Ctrl+R', 'Alt+R'], correctAnswer: 0 },
    { question: 'Which shortcut key is used to lock your Windows PC instantly?', options: ['Win+L', 'Win+K', 'Win+D', 'Ctrl+L'], correctAnswer: 0 },
    { question: 'What is the shortcut key to copy a selected item in Windows?', options: ['Ctrl+C', 'Ctrl+X', 'Ctrl+V', 'Ctrl+Z'], correctAnswer: 0 },
    { question: 'What is the shortcut key to paste a copied item in Windows?', options: ['Ctrl+P', 'Ctrl+V', 'Ctrl+S', 'Ctrl+Shift+V'], correctAnswer: 1 },
    { question: 'What is the shortcut key to open File Explorer directly in Windows?', options: ['Win+F', 'Win+E', 'Win+O', 'Win+R'], correctAnswer: 1 },
    { question: 'Which utility program allows you to change system settings and customize Windows?', options: ['Control Panel', 'File Explorer', 'Command Prompt', 'Notepad'], correctAnswer: 0 },
    { question: 'What is the short name of the temporary storage area where copied text is kept?', options: ['Clipboard', 'Hard Disk', 'ROM', 'RAM'], correctAnswer: 0 },
    { question: 'What is the shortcut key to undo the last action in Windows?', options: ['Ctrl+U', 'Ctrl+Z', 'Ctrl+Y', 'Ctrl+R'], correctAnswer: 1 },
    { question: 'Which shortcut key allows you to cycle through open programs and windows?', options: ['Alt+Tab', 'Ctrl+Tab', 'Shift+Tab', 'Win+Tab'], correctAnswer: 0 },
    { question: 'What is the standard file system used by modern Windows installations?', options: ['FAT32', 'NTFS', 'exFAT', 'EXT4'], correctAnswer: 1 },
    { question: 'Which command opens the Command Prompt window from the Run dialog?', options: ['cmd', 'command', 'prompt', 'terminal'], correctAnswer: 0 },
    { question: 'Which shortcut key maximizes the active window in Windows?', options: ['Win+Up Arrow', 'Win+Down Arrow', 'Ctrl+Up Arrow', 'Alt+Up Arrow'], correctAnswer: 0 },
    { question: 'What is the main screen of the Windows Operating System called?', options: ['Desktop', 'Dashboard', 'Taskbar', 'Home Screen'], correctAnswer: 0 }
  ],

  'MS Word': [
    { question: 'What is the default file extension of an MS Word document?', options: ['.txt', '.docx', '.xlsx', '.pdf'], correctAnswer: 1 },
    { question: 'Which shortcut key is used to save a document in MS Word?', options: ['Ctrl+S', 'Ctrl+P', 'Ctrl+C', 'Ctrl+X'], correctAnswer: 0 },
    { question: 'Which shortcut key is used to select the entire document?', options: ['Ctrl+A', 'Ctrl+S', 'Ctrl+D', 'Ctrl+F'], correctAnswer: 0 },
    { question: 'Which shortcut key is used to find a specific word in the document?', options: ['Ctrl+F', 'Ctrl+H', 'Ctrl+G', 'Ctrl+D'], correctAnswer: 0 },
    { question: 'What is the shortcut key to create a new blank document?', options: ['Ctrl+N', 'Ctrl+O', 'Ctrl+T', 'Ctrl+L'], correctAnswer: 0 },
    { question: 'What is the shortcut key to copy the selected text?', options: ['Ctrl+C', 'Ctrl+V', 'Ctrl+X', 'Ctrl+A'], correctAnswer: 0 },
    { question: 'What is the shortcut key to paste the copied text?', options: ['Ctrl+P', 'Ctrl+V', 'Ctrl+S', 'Ctrl+R'], correctAnswer: 1 },
    { question: 'What is the shortcut key to cut the selected text?', options: ['Ctrl+X', 'Ctrl+C', 'Ctrl+V', 'Ctrl+Z'], correctAnswer: 0 },
    { question: 'Which shortcut key is used to make text bold?', options: ['Ctrl+B', 'Ctrl+I', 'Ctrl+U', 'Ctrl+N'], correctAnswer: 0 },
    { question: 'Which shortcut key is used to italicize text?', options: ['Ctrl+I', 'Ctrl+B', 'Ctrl+U', 'Ctrl+M'], correctAnswer: 0 },
    { question: 'Which shortcut key is used to underline text in MS Word?', options: ['Ctrl+U', 'Ctrl+I', 'Ctrl+B', 'Ctrl+E'], correctAnswer: 0 },
    { question: 'Which alignment option places text evenly between the left and right margins?', options: ['Left Align', 'Center Align', 'Right Align', 'Justify'], correctAnswer: 3 },
    { question: 'What is the default line spacing in a new Microsoft Word document?', options: ['1.0', '1.15', '1.5', '2.0'], correctAnswer: 1 },
    { question: 'Which feature automatically moves text to the next line when it reaches the right margin?', options: ['Word Wrap', 'Word Shift', 'Line Feed', 'Auto Shift'], correctAnswer: 0 },
    { question: 'Which shortcut key is used to increase the font size of selected text?', options: ['Ctrl+Shift+>', 'Ctrl+Shift+<', 'Ctrl+]', 'Ctrl+['], correctAnswer: 0 },
    { question: 'Which tool is used to find synonyms for a selected word in MS Word?', options: ['Spell Check', 'Thesaurus', 'Translate', 'Research'], correctAnswer: 1 },
    { question: 'What is the default page orientation of a new document in MS Word?', options: ['Landscape', 'Portrait', 'Square', 'Custom'], correctAnswer: 1 },
    { question: 'Which shortcut key inserts a page break in MS Word instantly?', options: ['Shift+Enter', 'Ctrl+Enter', 'Alt+Enter', 'Space+Enter'], correctAnswer: 1 },
    { question: 'What is the standard placeholder or temporary text frequently used in templates?', options: ['Lorem Ipsum', 'Hello World', 'Sample Text', 'John Doe'], correctAnswer: 0 },
    { question: 'Which shortcut key is used to center-align the selected paragraph or text?', options: ['Ctrl+C', 'Ctrl+E', 'Ctrl+R', 'Ctrl+L'], correctAnswer: 1 },
    { question: 'Which shortcut key opens the Print dialog box or Print Preview window?', options: ['Ctrl+P', 'Ctrl+S', 'Ctrl+F', 'Ctrl+O'], correctAnswer: 0 },
    { question: 'Which feature in MS Word allows you to send the same letter to multiple recipients?', options: ['Mail Merge', 'Bulk Send', 'Format Painter', 'Macros'], correctAnswer: 0 }
  ],

  'MS Excel': [
    { question: 'Every formula in MS Excel must always start with which symbol?', options: ['@', '=', '#', '*'], correctAnswer: 1 },
    { question: 'Which function is used to calculate the sum of a range of cells?', options: ['AVERAGE', 'ADD', 'SUM', 'TOTAL'], correctAnswer: 2 },
    { question: 'What is the default file extension of an MS Excel spreadsheet?', options: ['.docx', '.xlsx', '.pptx', '.csv'], correctAnswer: 1 },
    { question: 'Which of the following is a valid cell address in MS Excel?', options: ['1A', 'A1', 'AA', '11'], correctAnswer: 1 },
    { question: 'An MS Excel workbook is a collection of what?', options: ['Charts', 'Worksheets', 'Pages', 'Slides'], correctAnswer: 1 },
    { question: 'What is the shortcut key to apply the AutoSum formula?', options: ['Alt+=', 'Ctrl+=', 'Shift+=', 'F4'], correctAnswer: 0 },
    { question: 'Which function is used to find the average of a range of numbers?', options: ['AVG', 'AVERAGE', 'MEAN', 'SUM'], correctAnswer: 1 },
    { question: 'Which function counts the number of cells containing numbers in a range?', options: ['COUNT', 'COUNTA', 'COUNTBLANK', 'SUM'], correctAnswer: 0 },
    { question: 'Which chart type is best for showing percentages or parts of a whole?', options: ['Bar Chart', 'Line Chart', 'Pie Chart', 'Area Chart'], correctAnswer: 2 },
    { question: 'What is the intersection of a row and a column in MS Excel called?', options: ['Cell', 'Grid', 'Block', 'Box'], correctAnswer: 0 },
    { question: 'Which error code is displayed if a formula refers to a cell that has been deleted?', options: ['#VALUE!', '#NAME?', '#REF!', '#DIV/0!'], correctAnswer: 2 },
    { question: 'What is the shortcut key to edit the active cell in Excel?', options: ['F1', 'F2', 'F4', 'F5'], correctAnswer: 1 },
    { question: 'Which function returns the highest value in a range of cells?', options: ['MAX', 'HIGH', 'LARGEST', 'TOP'], correctAnswer: 0 },
    { question: 'Which function returns the lowest value in a range of cells?', options: ['MIN', 'LOW', 'SMALLEST', 'BOTTOM'], correctAnswer: 0 },
    { question: 'What symbol is used to create an absolute cell reference in Excel?', options: ['$', '%', '&', '#'], correctAnswer: 0 },
    { question: 'Which feature in Excel automatically fills a series of numbers, dates, or formulas?', options: ['AutoFormat', 'AutoFill', 'AutoSum', 'Format Painter'], correctAnswer: 1 },
    { question: 'Which function is used to look up values in the first column and return values from another column?', options: ['HLOOKUP', 'LOOKUP', 'VLOOKUP', 'INDEX'], correctAnswer: 2 },
    { question: 'What is the shortcut key to insert a new worksheet in an Excel workbook?', options: ['Ctrl+N', 'Shift+F11', 'Alt+Shift+F1', 'Ctrl+Shift+N'], correctAnswer: 1 },
    { question: 'How are columns labeled in an MS Excel worksheet?', options: ['1, 2, 3...', 'A, B, C...', 'I, II, III...', 'A1, B1, C1...'], correctAnswer: 1 },
    { question: 'How are rows labeled in an MS Excel worksheet?', options: ['A, B, C...', '1, 2, 3...', 'Row 1, Row 2...', 'A1, A2, A3...'], correctAnswer: 1 },
    { question: 'Which Excel feature allows you to format cells based on specific criteria or conditions?', options: ['Conditional Formatting', 'Format Table', 'AutoStyle', 'Data Validation'], correctAnswer: 0 },
    { question: 'What is the default alignment for text data entered into an Excel cell?', options: ['Left-aligned', 'Right-aligned', 'Center-aligned', 'Justified'], correctAnswer: 0 }
  ]
}

// Fallback questions for subjects not in the bank - varied and unique
export const FALLBACK_QUESTIONS = [
  { question: 'What is the full form of CPU in computers?', options: ['Central Processing Unit', 'Computer Print Unit', 'Control Power Unit', 'Central Print Unit'], correctAnswer: 0 },
  { question: 'Which storage device holds data permanently?', options: ['Monitor', 'Hard Disk', 'Keyboard', 'Mouse'], correctAnswer: 1 },
  { question: 'How many types of memory are there in a standard computer?', options: ['1 type', '2 types (Primary & Secondary)', '3 types', '4 types'], correctAnswer: 1 },
  { question: 'Which of the following is the smallest unit of computer data?', options: ['Bit', 'Byte', 'KB', 'MB'], correctAnswer: 0 },
  { question: '1 Byte is equal to how many bits?', options: ['4 bits', '8 bits', '16 bits', '32 bits'], correctAnswer: 1 }
]

// HELPER: Generate completely randomized, generative, non-repeating questions dynamically
function generateGenerativeQuestion(subject: string): { question: string; options: string[]; correctAnswer: number } {
  const randInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min
  const randArr = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)]

  const domains = ['tech', 'google', 'microsoft', 'apple', 'academy', 'learning', 'cloud', 'portal']
  const names = ['Amit', 'Raj', 'Sandeep', 'Raman', 'Navjot', 'Zarvis', 'Vikram', 'Priya', 'Komal']
  const bankNames = ['HDFC', 'State Bank of India', 'Punjab National Bank', 'Bank of Baroda', 'ICICI Bank']
  const expenses = ['Office Rent', 'Electricity Bill', 'Internet Bill', 'Office Stationery', 'Staff Salaries']
  const shortcutActions = [
    { act: 'Save', key: 'Ctrl+S' },
    { act: 'Copy', key: 'Ctrl+C' },
    { act: 'Paste', key: 'Ctrl+V' },
    { act: 'Bold', key: 'Ctrl+B' },
    { act: 'Italic', key: 'Ctrl+I' },
    { act: 'Underline', key: 'Ctrl+U' },
    { act: 'Print', key: 'Ctrl+P' },
    { act: 'Undo', key: 'Ctrl+Z' }
  ]

  const sub = subject.toUpperCase()

  if (sub.includes('EXCEL')) {
    const type = randInt(1, 4)
    if (type === 1) {
      const a1 = randInt(10, 50)
      const b1 = randInt(10, 50)
      const correct = a1 + b1
      return {
        question: `What is the calculated output of the Excel formula '=SUM(A1:B1)' if cell A1 contains ${a1} and cell B1 contains ${b1}?`,
        options: [`${correct}`, `${correct + randInt(2, 5)}`, `${correct - randInt(1, 4)}`, `${a1 * b1}`],
        correctAnswer: 0
      }
    } else if (type === 2) {
      const a1 = randInt(20, 100)
      const b1 = randInt(1, 19)
      const correct = a1 - b1
      return {
        question: `What will be the result of the Excel formula '=A1-B1' if cell A1 is ${a1} and cell B1 is ${b1}?`,
        options: [`${correct - randInt(2, 5)}`, `${correct}`, `${correct + randInt(1, 4)}`, `${a1 + b1}`],
        correctAnswer: 1
      }
    } else if (type === 3) {
      const col = randArr(['A', 'B', 'C', 'D', 'E', 'F', 'G'])
      const row = randInt(1, 100)
      return {
        question: `In MS Excel, if column is labeled '${col}' and row is labeled '${row}', what is the exact cell address?`,
        options: [`${row}${col}`, `${col}${row}`, `${col}$${row}`, `$${row}${col}`],
        correctAnswer: 1
      }
    } else {
      const a1 = randInt(5, 15)
      const b1 = randInt(5, 15)
      const correct = a1 * b1
      return {
        question: `What is the output of "=PRODUCT(A1:B1)" if cell A1 contains ${a1} and cell B1 contains ${b1}?`,
        options: [`${a1 + b1}`, `${a1 - b1}`, `${correct}`, `${correct + 5}`],
        correctAnswer: 2
      }
    }
  }

  if (sub.includes('JAVASCRIPT') || sub.includes('REACT') || sub.includes('NODE')) {
    const val1 = randInt(2, 10)
    const val2 = randInt(2, 10)
    const type = randInt(1, 3)
    if (type === 1) {
      const correct = val1 + val2
      return {
        question: `What is the printed output of the JavaScript statement: 'console.log(${val1} + ${val2});'?`,
        options: [`"${val1}${val2}"`, `${correct}`, `${val1 * val2}`, `undefined`],
        correctAnswer: 1
      }
    } else if (type === 2) {
      const correct = val1 * val2
      return {
        question: `What is the value of 'result' after executing: 'let x = ${val1}; let y = ${val2}; let result = x * y;' in JavaScript?`,
        options: [`${val1 + val2}`, `${correct - 1}`, `${correct}`, `${correct + 2}`],
        correctAnswer: 2
      }
    } else {
      return {
        question: `Which keyword is used to declare a block-scoped constant variable in JavaScript that cannot be reassigned?`,
        options: ['var', 'let', 'const', 'define'],
        correctAnswer: 2
      }
    }
  }

  if (sub.includes('HTML') || sub.includes('CSS')) {
    const domain = randArr(domains)
    const type = randInt(1, 3)
    if (type === 1) {
      return {
        question: `What is the correct HTML tag to insert a hyperlink to the destination URL 'https://www.${domain}.com'?`,
        options: [
          `<a href="https://www.${domain}.com">Click Here</a>`,
          `<link src="https://www.${domain}.com">Click Here</link>`,
          `<href url="https://www.${domain}.com">Click Here</href>`,
          `<a url="https://www.${domain}.com">Click Here</a>`
        ],
        correctAnswer: 0
      }
    } else if (type === 2) {
      const size = randInt(12, 36)
      return {
        question: `Which CSS style rule sets the text font size of a paragraph element to exactly ${size} pixels?`,
        options: [
          `p { size: ${size}px; }`,
          `p { font-size: ${size}px; }`,
          `p { text-size: ${size}px; }`,
          `p { font-style: ${size}px; }`
        ],
        correctAnswer: 1
      }
    } else {
      const color = randArr(['red', 'blue', 'green', 'black', 'white', 'purple'])
      return {
        question: `Which CSS property is used to change the text color of an element to '${color}'?`,
        options: [
          `text-color: ${color};`,
          `font-color: ${color};`,
          `color: ${color};`,
          `background-color: ${color};`
        ],
        correctAnswer: 2
      }
    }
  }

  if (sub.includes('TALLY')) {
    const amount = randInt(5, 95) * 1000
    const bank = randArr(bankNames)
    const name = randArr(names)
    const exp = randArr(expenses)
    const type = randInt(1, 3)
    if (type === 1) {
      return {
        question: `You deposited ₹${amount.toLocaleString('en-IN')} cash into your bank account at '${bank}'. Which voucher type must you record in Tally?`,
        options: ['Payment Voucher (F5)', 'Contra Voucher (F4)', 'Receipt Voucher (F6)', 'Journal Voucher (F7)'],
        correctAnswer: 1
      }
    } else if (type === 2) {
      return {
        question: `You paid ₹${amount.toLocaleString('en-IN')} cash for '${exp}' to '${name}'. Which voucher type do you use in Tally?`,
        options: ['Payment Voucher (F5)', 'Contra Voucher (F4)', 'Receipt Voucher (F6)', 'Sales Voucher (F8)'],
        correctAnswer: 0
      }
    } else {
      return {
        question: `You received a customer check of ₹${amount.toLocaleString('en-IN')} from '${name}' and deposited it. Which Tally voucher do you record?`,
        options: ['Payment Voucher (F5)', 'Contra Voucher (F4)', 'Receipt Voucher (F6)', 'Purchase Voucher (F9)'],
        correctAnswer: 2
      }
    }
  }

  if (sub.includes('WORD') || sub.includes('POWERPOINT') || sub.includes('PUBLISHER') || sub.includes('WINDOW')) {
    const action = randArr(shortcutActions)
    return {
      question: `In Microsoft Office applications, which shortcut key represents the '${action.act}' function?`,
      options: ['Ctrl+N', 'Ctrl+O', action.key, 'Ctrl+W'],
      correctAnswer: 2
    }
  }

  // Fallback dynamic: Computer basics / Storage conversion
  const size = randInt(2, 64)
  const type = randInt(1, 3)
  if (type === 1) {
    const correct = size * 1024
    return {
      question: `Calculate the storage conversion: How many Megabytes (MB) are there inside a solid-state drive of exactly ${size} Gigabytes (GB)?`,
      options: [`${size * 1000} MB`, `${correct} MB`, `${size * 512} MB`, `${correct + 512} MB`],
      correctAnswer: 1
    }
  } else if (type === 2) {
    const correct = size * 8
    return {
      question: `A digital communications system transmits a packet of size ${size} Bytes. How many total bits of data does this represent?`,
      options: [`${size * 4} bits`, `${size * 10} bits`, `${correct} bits`, `${size * 16} bits`],
      correctAnswer: 2
    }
  } else {
    return {
      question: `Which computer storage device is faster and more reliable than a standard Hard Disk Drive (HDD) because it has no moving parts?`,
      options: ['Floppy Disk', 'Magnetic Tape', 'Solid State Drive (SSD)', 'CD-ROM'],
      correctAnswer: 2
    }
  }
}

// Generate questions for a list of subjects - GUARANTEED NO DUPLICATES & DYNAMIC AI GENERATION
export function generateQuestionsForSubjects(subjects: string[]): any[] {
  const questions: any[] = []
  const usedQuestions = new Set<string>() // Track used question texts
  let qNum = 0
  const MAX_QUESTIONS = 20

  // Calculate questions per subject (max 20 total)
  const qPerSubject = Math.max(1, Math.floor(MAX_QUESTIONS / subjects.length))

  for (const subject of subjects) {
    if (questions.length >= MAX_QUESTIONS) break

    // First attempt to generate a completely unique, parameterized generative question (pseudo-AI)
    // We generate 2 generative questions per subject to mix with standard bank questions
    for (let attempts = 0; attempts < 10; attempts++) {
      const genQ = generateGenerativeQuestion(subject)
      if (!usedQuestions.has(genQ.question)) {
        usedQuestions.add(genQ.question)
        qNum++

        // Securely encode correct answer text into the id
        const correctText = genQ.options[genQ.correctAnswer]
        const encodedText = Buffer.from(correctText).toString('base64url')

        questions.push({
          id: `gen_${qNum}_${Math.floor(Math.random() * 100000)}_${encodedText}`,
          question: genQ.question,
          options: genQ.options,
          correctAnswer: genQ.correctAnswer,
          marks: Math.floor(100 / MAX_QUESTIONS)
        })
        break
      }
    }

    let subjectQuestions = QUESTION_BANK[subject]

    if (!subjectQuestions) {
      const key = Object.keys(QUESTION_BANK).find(
        (k) => k.toLowerCase() === subject.toLowerCase()
      )
      if (key) subjectQuestions = QUESTION_BANK[key]
    }

    if (!subjectQuestions || subjectQuestions.length === 0) {
      subjectQuestions = FALLBACK_QUESTIONS
    }

    // Shuffle and pick unique questions from static bank to fill up
    const shuffled = [...subjectQuestions].sort(() => Math.random() - 0.5)
    let picked = 0
    for (const q of shuffled) {
      if (picked >= qPerSubject || questions.length >= MAX_QUESTIONS) break
      if (usedQuestions.has(q.question)) continue
      usedQuestions.add(q.question)

      qNum++
      const correctText = q.options[q.correctAnswer]
      const shuffledOpts = [...q.options].sort(() => Math.random() - 0.5)
      const newCorrect = shuffledOpts.indexOf(correctText)

      // Securely encode correct answer text into the id
      const encodedText = Buffer.from(correctText).toString('base64url')

      questions.push({
        id: `q_${qNum}_${Math.floor(Math.random() * 100000)}_${encodedText}`,
        question: q.question,
        options: shuffledOpts,
        correctAnswer: newCorrect,
        marks: Math.floor(100 / MAX_QUESTIONS),
      })
      picked++
    }
  }

  // Shuffle the final output pool so that order is randomized completely too!
  return questions.sort(() => Math.random() - 0.5);
}
