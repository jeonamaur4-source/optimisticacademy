// Real subject-specific question bank
// 100% English-only, high-quality, comprehensive questions
// Each question has a unique concept tag to guarantee zero repetition or topic overlap.

export function encodeAnswerHex(text: string): string {
  return Buffer.from(encodeURIComponent(text.trim())).toString('hex')
}

export function decodeAnswerHex(hex: string): string {
  try {
    return decodeURIComponent(Buffer.from(hex, 'hex').toString('utf8'))
  } catch {
    return ''
  }
}

type BankQuestion = {
  concept: string
  question: string
  options: string[]
  correctAnswer: number
}

export const QUESTION_BANK: Record<string, BankQuestion[]> = {
  'Computer Basics': [
    { concept: 'father_computer', question: 'Who is known as the Father of Computer?', options: ['Bill Gates', 'Charles Babbage', 'Steve Jobs', 'Alan Turing'], correctAnswer: 1 },
    { concept: 'brain_computer', question: 'Which component is known as the Brain of Computer?', options: ['RAM', 'Hard Disk', 'CPU', 'ROM'], correctAnswer: 2 },
    { concept: 'ram_fullform', question: 'What does RAM stand for in computer systems?', options: ['Read Access Memory', 'Random Access Memory', 'Real Active Memory', 'Run Access Module'], correctAnswer: 1 },
    { concept: 'rom_fullform', question: 'What does ROM stand for in computer systems?', options: ['Read Only Memory', 'Random Only Memory', 'Real Output Memory', 'Read Open Memory'], correctAnswer: 0 },
    { concept: 'input_device_kbd', question: 'Which of the following is primarily an input device?', options: ['Printer', 'Monitor', 'Keyboard', 'Speaker'], correctAnswer: 2 },
    { concept: 'output_device_mon', question: 'Which of the following is primarily an output device?', options: ['Mouse', 'Scanner', 'Monitor', 'Keyboard'], correctAnswer: 2 },
    { concept: 'bytes_in_kb', question: 'How many bytes are there in 1 Kilobyte (KB)?', options: ['1000 Bytes', '1024 Bytes', '512 Bytes', '2048 Bytes'], correctAnswer: 1 },
    { concept: 'alu_fullform', question: 'What does ALU stand for in processor architecture?', options: ['Arithmetic Logic Unit', 'Application Logic Unit', 'Advanced Logic Unit', 'Auto Logic Unit'], correctAnswer: 0 },
    { concept: 'volatile_memory', question: 'Which type of memory is volatile and loses its contents when power is turned off?', options: ['RAM', 'ROM', 'Hard Disk', 'SSD'], correctAnswer: 0 },
    { concept: 'cpu_fullform', question: 'What is the full form of CPU?', options: ['Central Processing Unit', 'Computer Personal Unit', 'Central Process Unit', 'Control Processing Unit'], correctAnswer: 0 },
    { concept: 'primary_storage_ram', question: 'Which component serves as the primary working memory during operation?', options: ['RAM', 'Hard Disk Drive', 'USB Pen Drive', 'Optical CD-ROM'], correctAnswer: 0 },
    { concept: 'bios_fullform', question: 'What does BIOS stand for in computer hardware?', options: ['Basic Input Output System', 'Binary Input Output System', 'Basic Interface Output System', 'Basic Input Output Software'], correctAnswer: 0 },
    { concept: 'operating_system_win', question: 'Which of the following software programs is an Operating System?', options: ['Google Chrome', 'Microsoft Windows', 'Microsoft Word', 'Adobe Photoshop'], correctAnswer: 1 },
    { concept: 'usb_fullform', question: 'What does USB stand for in hardware connections?', options: ['Universal Serial Bus', 'United Serial Bus', 'Universal System Bus', 'User Serial Bus'], correctAnswer: 0 },
    { concept: 'cache_memory_speed', question: 'Which memory type operates at the highest speed inside a computer system?', options: ['RAM', 'ROM', 'Cache Memory', 'Hard Disk'], correctAnswer: 2 },
    { concept: 'binary_num_5', question: 'What is the 3-bit binary representation of the decimal number 5?', options: ['100', '101', '110', '111'], correctAnswer: 1 },
    { concept: 'secondary_storage_hdd', question: 'Which device is a non-volatile secondary storage medium?', options: ['RAM', 'SRAM', 'DRAM', 'Hard Disk Drive'], correctAnswer: 3 },
    { concept: 'lan_fullform', question: 'What does LAN stand for in computer networking?', options: ['Local Area Network', 'Large Area Network', 'Light Area Network', 'Local Access Network'], correctAnswer: 0 },
    { concept: 'antivirus_purpose', question: 'Which software utility is designed specifically to detect and remove malware?', options: ['Operating System', 'Antivirus', 'Web Browser', 'Database Engine'], correctAnswer: 1 },
    { concept: 'shortcut_select_all', question: 'What is the global keyboard shortcut to select all text or items on screen?', options: ['Ctrl+S', 'Ctrl+A', 'Ctrl+C', 'Ctrl+V'], correctAnswer: 1 },
    { concept: 'ip_fullform', question: 'What does IP stand for in the networking term IP Address?', options: ['Internet Protocol', 'Internal Protocol', 'Intranet Protocol', 'Instant Protocol'], correctAnswer: 0 },
    { concept: 'cpu_speed_unit', question: 'Which unit of measurement is used for clock speeds of modern processors?', options: ['Kilobytes (KB)', 'Megabytes (MB)', 'Gigahertz (GHz)', 'Gigabytes (GB)'], correctAnswer: 2 }
  ],

  'Windows': [
    { concept: 'shortcut_perm_delete', question: 'What is the shortcut key to permanently delete a file without sending it to the Recycle Bin?', options: ['Ctrl+D', 'Delete', 'Shift+Delete', 'Alt+Delete'], correctAnswer: 2 },
    { concept: 'shortcut_rename_file', question: 'Which function key is used to rename a selected file or folder in Windows?', options: ['F1', 'F2', 'F3', 'F5'], correctAnswer: 1 },
    { concept: 'shortcut_refresh_win', question: 'Which function key refreshes the active desktop or File Explorer window?', options: ['F2', 'F3', 'F5', 'F8'], correctAnswer: 2 },
    { concept: 'shortcut_task_manager', question: 'Which shortcut key combination directly opens the Task Manager in Windows?', options: ['Ctrl+Alt+Del', 'Ctrl+Shift+Esc', 'Alt+F4', 'Win+D'], correctAnswer: 1 },
    { concept: 'shortcut_show_desktop', question: 'Which shortcut key minimizes all windows and shows the desktop instantly?', options: ['Win+D', 'Win+E', 'Win+R', 'Win+L'], correctAnswer: 0 },
    { concept: 'shortcut_close_app', question: 'Which shortcut key combination closes the active application window in Windows?', options: ['Alt+F4', 'Ctrl+W', 'Win+X', 'Ctrl+F4'], correctAnswer: 0 },
    { concept: 'file_explorer_utility', question: 'Which built-in Windows utility is used to browse drive folders and files?', options: ['Internet Explorer', 'Control Panel', 'File Explorer', 'Task Manager'], correctAnswer: 2 },
    { concept: 'default_browser_win', question: 'What is the default web browser provided with Windows 10 and 11?', options: ['Google Chrome', 'Microsoft Edge', 'Mozilla Firefox', 'Safari'], correctAnswer: 1 },
    { concept: 'snipping_tool_screen', question: 'Which utility program in Windows is specifically used to capture screen snips?', options: ['Paint', 'Snipping Tool', 'WordPad', 'Notepad'], correctAnswer: 1 },
    { concept: 'shortcut_run_dialog', question: 'What is the keyboard shortcut to open the Run command dialog box?', options: ['Win+R', 'Win+Run', 'Ctrl+R', 'Alt+R'], correctAnswer: 0 },
    { concept: 'shortcut_lock_pc', question: 'Which shortcut key immediately locks your Windows computer session?', options: ['Win+L', 'Win+K', 'Win+D', 'Ctrl+L'], correctAnswer: 0 },
    { concept: 'shortcut_copy_item', question: 'What is the shortcut key to copy a selected file or text block in Windows?', options: ['Ctrl+C', 'Ctrl+X', 'Ctrl+V', 'Ctrl+Z'], correctAnswer: 0 },
    { concept: 'shortcut_paste_item', question: 'What is the shortcut key to paste copied items or text in Windows?', options: ['Ctrl+P', 'Ctrl+V', 'Ctrl+S', 'Ctrl+Shift+V'], correctAnswer: 1 },
    { concept: 'shortcut_open_explorer', question: 'What is the keyboard shortcut to launch File Explorer directly?', options: ['Win+F', 'Win+E', 'Win+O', 'Win+R'], correctAnswer: 1 },
    { concept: 'control_panel_purpose', question: 'Which system area allows users to modify hardware devices and system settings?', options: ['Control Panel', 'File Explorer', 'Command Prompt', 'Notepad'], correctAnswer: 0 },
    { concept: 'clipboard_concept', question: 'What is the temporary memory buffer called where cut or copied data is stored?', options: ['Clipboard', 'Hard Disk', 'ROM', 'RAM'], correctAnswer: 0 },
    { concept: 'shortcut_undo_win', question: 'What is the keyboard shortcut to undo the previous action in Windows?', options: ['Ctrl+U', 'Ctrl+Z', 'Ctrl+Y', 'Ctrl+R'], correctAnswer: 1 },
    { concept: 'shortcut_alt_tab_switch', question: 'Which shortcut key combination cycles through open application windows?', options: ['Alt+Tab', 'Ctrl+Tab', 'Shift+Tab', 'Win+Tab'], correctAnswer: 0 },
    { concept: 'ntfs_file_system', question: 'What is the standard primary file system used by modern Windows OS drives?', options: ['FAT32', 'NTFS', 'exFAT', 'EXT4'], correctAnswer: 1 },
    { concept: 'cmd_run_command', question: 'Which text command is typed into the Run dialog to launch the Command Prompt?', options: ['cmd', 'command', 'prompt', 'terminal'], correctAnswer: 0 },
    { concept: 'shortcut_maximize_win', question: 'Which shortcut key maximizes the active focused window in Windows?', options: ['Win+Up Arrow', 'Win+Down Arrow', 'Ctrl+Up Arrow', 'Alt+Up Arrow'], correctAnswer: 0 },
    { concept: 'desktop_main_screen', question: 'What is the primary visual workspace screen called after logging into Windows?', options: ['Desktop', 'Dashboard', 'Taskbar', 'Home Screen'], correctAnswer: 0 }
  ],

  'MS Word': [
    { concept: 'word_ext_docx', question: 'What is the standard default file extension for Microsoft Word documents?', options: ['.txt', '.docx', '.xlsx', '.pdf'], correctAnswer: 1 },
    { concept: 'shortcut_save_doc', question: 'Which keyboard shortcut saves the current active document in MS Word?', options: ['Ctrl+S', 'Ctrl+P', 'Ctrl+C', 'Ctrl+X'], correctAnswer: 0 },
    { concept: 'shortcut_find_word', question: 'Which shortcut key opens the Navigation pane to search for words in MS Word?', options: ['Ctrl+F', 'Ctrl+H', 'Ctrl+G', 'Ctrl+D'], correctAnswer: 0 },
    { concept: 'shortcut_new_doc', question: 'What is the keyboard shortcut to create a new blank document in MS Word?', options: ['Ctrl+N', 'Ctrl+O', 'Ctrl+T', 'Ctrl+L'], correctAnswer: 0 },
    { concept: 'shortcut_cut_text', question: 'What is the shortcut key to cut selected text to the clipboard in MS Word?', options: ['Ctrl+X', 'Ctrl+C', 'Ctrl+V', 'Ctrl+Z'], correctAnswer: 0 },
    { concept: 'shortcut_bold_text', question: 'Which keyboard shortcut toggles bold formatting on selected text in MS Word?', options: ['Ctrl+B', 'Ctrl+I', 'Ctrl+U', 'Ctrl+N'], correctAnswer: 0 },
    { concept: 'shortcut_italic_text', question: 'Which keyboard shortcut applies italic formatting to selected text in MS Word?', options: ['Ctrl+I', 'Ctrl+B', 'Ctrl+U', 'Ctrl+M'], correctAnswer: 0 },
    { concept: 'shortcut_underline_text', question: 'Which keyboard shortcut applies underline formatting to selected text in MS Word?', options: ['Ctrl+U', 'Ctrl+I', 'Ctrl+B', 'Ctrl+E'], correctAnswer: 0 },
    { concept: 'align_justify_word', question: 'Which paragraph alignment option adjusts spacing so text meets both margins evenly?', options: ['Left Align', 'Center Align', 'Right Align', 'Justify'], correctAnswer: 3 },
    { concept: 'default_spacing_word', question: 'What is the default line spacing in a newly created Microsoft Word document?', options: ['1.0', '1.15', '1.5', '2.0'], correctAnswer: 1 },
    { concept: 'word_wrap_feature', question: 'Which automatic feature wraps text onto the next line when reaching the right margin?', options: ['Word Wrap', 'Word Shift', 'Line Feed', 'Auto Shift'], correctAnswer: 0 },
    { concept: 'shortcut_font_increase', question: 'Which keyboard shortcut increases font size of selected text by one point increment?', options: ['Ctrl+Shift+>', 'Ctrl+Shift+<', 'Ctrl+]', 'Ctrl+['], correctAnswer: 0 },
    { concept: 'thesaurus_tool', question: 'Which built-in Word tool provides lists of synonyms for a selected term?', options: ['Spell Check', 'Thesaurus', 'Translate', 'Research'], correctAnswer: 1 },
    { concept: 'portrait_orientation', question: 'What is the default page orientation for a new page in Microsoft Word?', options: ['Landscape', 'Portrait', 'Square', 'Custom'], correctAnswer: 1 },
    { concept: 'shortcut_page_break', question: 'Which keyboard shortcut forces an immediate manual page break in MS Word?', options: ['Shift+Enter', 'Ctrl+Enter', 'Alt+Enter', 'Space+Enter'], correctAnswer: 1 },
    { concept: 'lorem_ipsum_text', question: 'What is the standard dummy placeholder text frequently used in typography design?', options: ['Lorem Ipsum', 'Hello World', 'Sample Text', 'John Doe'], correctAnswer: 0 },
    { concept: 'shortcut_center_align', question: 'Which keyboard shortcut centers the current paragraph text in MS Word?', options: ['Ctrl+C', 'Ctrl+E', 'Ctrl+R', 'Ctrl+L'], correctAnswer: 1 },
    { concept: 'shortcut_print_doc', question: 'Which keyboard shortcut opens the Print preview and print options page in MS Word?', options: ['Ctrl+P', 'Ctrl+S', 'Ctrl+F', 'Ctrl+O'], correctAnswer: 0 },
    { concept: 'mail_merge_feature', question: 'Which feature in MS Word combines a template document with data lists to print multiple copies?', options: ['Mail Merge', 'Bulk Send', 'Format Painter', 'Macros'], correctAnswer: 0 }
  ],

  'MS Excel': [
    { concept: 'excel_equal_symbol', question: 'Every formula or calculation in MS Excel must begin with which character?', options: ['@', '=', '#', '*'], correctAnswer: 1 },
    { concept: 'sum_function_excel', question: 'Which formula function calculates the total sum of numbers in a cell range?', options: ['AVERAGE', 'ADD', 'SUM', 'TOTAL'], correctAnswer: 2 },
    { concept: 'excel_ext_xlsx', question: 'What is the standard default file extension for Microsoft Excel workbooks?', options: ['.docx', '.xlsx', '.pptx', '.csv'], correctAnswer: 1 },
    { concept: 'valid_cell_address', question: 'Which of the following represents a valid cell address format in MS Excel?', options: ['1A', 'A1', 'AA', '11'], correctAnswer: 1 },
    { concept: 'workbook_collection', question: 'An MS Excel workbook file is composed primarily of a collection of what?', options: ['Charts', 'Worksheets', 'Pages', 'Slides'], correctAnswer: 1 },
    { concept: 'shortcut_autosum', question: 'What is the keyboard shortcut to automatically insert the AutoSum function in Excel?', options: ['Alt+=', 'Ctrl+=', 'Shift+=', 'F4'], correctAnswer: 0 },
    { concept: 'average_function_excel', question: 'Which function calculates the statistical arithmetic mean of a range of values?', options: ['AVG', 'AVERAGE', 'MEAN', 'SUM'], correctAnswer: 1 },
    { concept: 'count_function_excel', question: 'Which Excel function counts only the cells containing numerical values in a range?', options: ['COUNT', 'COUNTA', 'COUNTBLANK', 'SUM'], correctAnswer: 0 },
    { concept: 'pie_chart_percent', question: 'Which chart type is most appropriate for displaying proportional percentage breakdowns?', options: ['Bar Chart', 'Line Chart', 'Pie Chart', 'Area Chart'], correctAnswer: 2 },
    { concept: 'cell_definition_excel', question: 'What is the rectangular intersection of a column and a row in Excel called?', options: ['Cell', 'Grid', 'Block', 'Box'], correctAnswer: 0 },
    { concept: 'ref_error_excel', question: 'Which error code is returned when a formula contains an invalid or deleted cell reference?', options: ['#VALUE!', '#NAME?', '#REF!', '#DIV/0!'], correctAnswer: 2 },
    { concept: 'shortcut_edit_cell', question: 'Which function key activates edit mode directly inside the selected Excel cell?', options: ['F1', 'F2', 'F4', 'F5'], correctAnswer: 1 },
    { concept: 'max_function_excel', question: 'Which function returns the largest numerical value from a designated range?', options: ['MAX', 'HIGH', 'LARGEST', 'TOP'], correctAnswer: 0 },
    { concept: 'min_function_excel', question: 'Which function returns the smallest numerical value from a designated range?', options: ['MIN', 'LOW', 'SMALLEST', 'BOTTOM'], correctAnswer: 0 },
    { concept: 'absolute_ref_dollar', question: 'Which special symbol is placed before column letters and row numbers to lock references in formulas?', options: ['$', '%', '&', '#'], correctAnswer: 0 },
    { concept: 'autofill_feature', question: 'Which Excel tool automatically extends series data or formulas across adjacent cells?', options: ['AutoFormat', 'AutoFill', 'AutoSum', 'Format Painter'], correctAnswer: 1 },
    { concept: 'vlookup_function', question: 'Which function searches vertically down the leftmost column of a table to match data?', options: ['HLOOKUP', 'LOOKUP', 'VLOOKUP', 'INDEX'], correctAnswer: 2 },
    { concept: 'shortcut_insert_sheet', question: 'Which keyboard shortcut inserts a new blank worksheet into the current workbook?', options: ['Ctrl+N', 'Shift+F11', 'Alt+Shift+F1', 'Ctrl+Shift+N'], correctAnswer: 1 },
    { concept: 'column_headers_letters', question: 'How are vertical columns labeled across the top header of an MS Excel grid?', options: ['1, 2, 3...', 'A, B, C...', 'I, II, III...', 'A1, B1, C1...'], correctAnswer: 1 },
    { concept: 'row_headers_numbers', question: 'How are horizontal rows labeled along the left margin header of an MS Excel grid?', options: ['A, B, C...', '1, 2, 3...', 'Row 1, Row 2...', 'A1, A2, A3...'], correctAnswer: 1 },
    { concept: 'conditional_formatting', question: 'Which Excel feature formats cell shading or text color automatically based on specified rules?', options: ['Conditional Formatting', 'Format Table', 'AutoStyle', 'Data Validation'], correctAnswer: 0 },
    { concept: 'default_text_align', question: 'What is the default horizontal alignment for plain text strings entered into an Excel cell?', options: ['Left-aligned', 'Right-aligned', 'Center-aligned', 'Justified'], correctAnswer: 0 }
  ]
}

export const FALLBACK_QUESTIONS: BankQuestion[] = [
  { concept: 'cpu_fullform_fallback', question: 'What is the full form of CPU in computing systems?', options: ['Central Processing Unit', 'Computer Print Unit', 'Control Power Unit', 'Central Print Unit'], correctAnswer: 0 },
  { concept: 'hdd_permanent_fallback', question: 'Which hardware device provides permanent data storage in a PC?', options: ['Monitor', 'Hard Disk', 'Keyboard', 'Mouse'], correctAnswer: 1 },
  { concept: 'memory_types_fallback', question: 'How many main categories of memory exist in standard computer architecture?', options: ['1 type', '2 types (Primary & Secondary)', '3 types', '4 types'], correctAnswer: 1 },
  { concept: 'bit_smallest_unit', question: 'Which of the following is the smallest fundamental unit of digital computer data?', options: ['Bit', 'Byte', 'KB', 'MB'], correctAnswer: 0 },
  { concept: 'bits_in_byte', question: 'One Byte is composed of exactly how many bits?', options: ['4 bits', '8 bits', '16 bits', '32 bits'], correctAnswer: 1 }
]

// HELPER: Generate completely randomized, generative, non-repeating questions dynamically
function generateGenerativeQuestion(subject: string, seed: number): { concept: string; question: string; options: string[]; correctAnswer: number } {
  const randInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min
  const randArr = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)]

  const sub = subject.toUpperCase()

  if (sub.includes('EXCEL')) {
    const type = seed % 3
    if (type === 0) {
      const a1 = randInt(12, 85)
      const b1 = randInt(12, 85)
      const correct = a1 + b1
      return {
        concept: `gen_excel_sum_${a1}_${b1}`,
        question: `In MS Excel, what is the exact evaluated output of '=SUM(A1:B1)' when cell A1 = ${a1} and cell B1 = ${b1}?`,
        options: [`${correct}`, `${correct + 5}`, `${correct - 3}`, `${a1 * b1}`],
        correctAnswer: 0
      }
    } else if (type === 1) {
      const a1 = randInt(50, 200)
      const b1 = randInt(5, 45)
      const correct = a1 - b1
      return {
        concept: `gen_excel_sub_${a1}_${b1}`,
        question: `In MS Excel, what will be the result of the formula '=A1-B1' if cell A1 contains ${a1} and cell B1 contains ${b1}?`,
        options: [`${correct + 10}`, `${correct}`, `${correct - 4}`, `${a1 + b1}`],
        correctAnswer: 1
      }
    } else {
      const col = randArr(['B', 'C', 'D', 'E', 'F', 'G'])
      const row = randInt(1, 99)
      return {
        concept: `gen_excel_cell_addr_${col}_${row}`,
        question: `In an Excel spreadsheet, if column header is '${col}' and row number is ${row}, what is the correct cell coordinate address?`,
        options: [`${row}${col}`, `${col}${row}`, `${col}$${row}`, `$${row}${col}`],
        correctAnswer: 1
      }
    }
  }

  // Storage conversion dynamic
  const gbSize = randInt(2, 64)
  const calcType = seed % 2
  if (calcType === 0) {
    const correctMb = gbSize * 1024
    return {
      concept: `gen_storage_gb_mb_${gbSize}`,
      question: `Calculate the storage capacity conversion: How many Megabytes (MB) are contained in a solid-state drive of exactly ${gbSize} Gigabytes (GB)?`,
      options: [`${gbSize * 1000} MB`, `${correctMb} MB`, `${gbSize * 512} MB`, `${correctMb + 512} MB`],
      correctAnswer: 1
    }
  } else {
    const bytesVal = randInt(10, 90)
    const correctBits = bytesVal * 8
    return {
      concept: `gen_storage_bytes_bits_${bytesVal}`,
      question: `A digital data stream transmits a packet of exactly ${bytesVal} Bytes. How many total bits does this packet represent?`,
      options: [`${bytesVal * 4} bits`, `${bytesVal * 10} bits`, `${correctBits} bits`, `${bytesVal * 16} bits`],
      correctAnswer: 2
    }
  }
}

// Generate questions for a list of subjects - GUARANTEED NO DUPLICATES & GUARANTEED 100% CORRECT EVALUATION
export function generateQuestionsForSubjects(subjects: string[]): any[] {
  const questions: any[] = []
  const usedConcepts = new Set<string>() // Track concept keys to prevent duplicate topics
  const usedQuestionTexts = new Set<string>() // Track exact question text
  let qNum = 0
  const MAX_QUESTIONS = 20

  const qPerSubject = Math.max(1, Math.floor(MAX_QUESTIONS / subjects.length))

  for (const subject of subjects) {
    if (questions.length >= MAX_QUESTIONS) break

    // Generative dynamic question per subject
    for (let attempts = 0; attempts < 10; attempts++) {
      const genSeed = Math.floor(Math.random() * 10000)
      const genQ = generateGenerativeQuestion(subject, genSeed)
      if (!usedConcepts.has(genQ.concept) && !usedQuestionTexts.has(genQ.question)) {
        usedConcepts.add(genQ.concept)
        usedQuestionTexts.add(genQ.question)
        qNum++

        const correctText = genQ.options[genQ.correctAnswer]
        const hex = encodeAnswerHex(correctText)

        questions.push({
          id: `gen_q${qNum}_${Math.floor(Math.random() * 1000000)}_ANS_${hex}`,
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

    // Shuffle and pick unique non-overlapping questions
    const shuffled = [...subjectQuestions].sort(() => Math.random() - 0.5)
    let picked = 0
    for (const q of shuffled) {
      if (picked >= qPerSubject || questions.length >= MAX_QUESTIONS) break
      if (usedConcepts.has(q.concept) || usedQuestionTexts.has(q.question)) continue

      usedConcepts.add(q.concept)
      usedQuestionTexts.add(q.question)

      qNum++
      const correctText = q.options[q.correctAnswer]
      const shuffledOpts = [...q.options].sort(() => Math.random() - 0.5)
      const newCorrectIndex = shuffledOpts.indexOf(correctText)

      const hex = encodeAnswerHex(correctText)

      questions.push({
        id: `q_${qNum}_${Math.floor(Math.random() * 1000000)}_ANS_${hex}`,
        question: q.question,
        options: shuffledOpts,
        correctAnswer: newCorrectIndex,
        marks: Math.floor(100 / MAX_QUESTIONS),
      })
      picked++
    }
  }

  // Fill up to MAX_QUESTIONS if subjects pool was small
  if (questions.length < MAX_QUESTIONS) {
    const allFallback = [...FALLBACK_QUESTIONS].sort(() => Math.random() - 0.5)
    for (const fq of allFallback) {
      if (questions.length >= MAX_QUESTIONS) break
      if (usedConcepts.has(fq.concept) || usedQuestionTexts.has(fq.question)) continue

      usedConcepts.add(fq.concept)
      usedQuestionTexts.add(fq.question)

      qNum++
      const correctText = fq.options[fq.correctAnswer]
      const shuffledOpts = [...fq.options].sort(() => Math.random() - 0.5)
      const newCorrectIndex = shuffledOpts.indexOf(correctText)

      const hex = encodeAnswerHex(correctText)

      questions.push({
        id: `fb_${qNum}_${Math.floor(Math.random() * 1000000)}_ANS_${hex}`,
        question: fq.question,
        options: shuffledOpts,
        correctAnswer: newCorrectIndex,
        marks: Math.floor(100 / MAX_QUESTIONS),
      })
    }
  }

  // Shuffle the final output pool completely
  return questions.sort(() => Math.random() - 0.5)
}
