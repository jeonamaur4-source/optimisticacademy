// Real subject-specific question bank
// 100% English-only, high-quality, comprehensive questions
// Each subject contains 20+ unique questions to prevent repeating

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
    { question: 'Which of the following is the smallest unit of computer data?', options: ['Bit', 'Byte', 'Kilobyte', 'Megabyte'], correctAnswer: 0 },
    { question: 'What is the main operating system of Apple Mac computers?', options: ['Windows', 'macOS', 'Linux', 'Android'], correctAnswer: 1 },
    { question: 'Which storage device has no moving parts and is faster than a standard HDD?', options: ['Floppy Disk', 'Magnetic Tape', 'SSD', 'CD-ROM'], correctAnswer: 2 },
    { question: 'What does USB stand for?', options: ['Universal Serial Bus', 'Ultra Speed Bus', 'United System Bus', 'Universal System Box'], correctAnswer: 0 },
    { question: 'Which of the following is system software?', options: ['MS Word', 'Google Chrome', 'Operating System', 'Photoshop'], correctAnswer: 2 },
    { question: 'What does BIOS stand for?', options: ['Basic Input Output System', 'Binary Input Output System', 'Basic Instruction Output System', 'Board Input Output System'], correctAnswer: 0 },
    { question: 'Which component of a computer is used to display visual output?', options: ['Monitor', 'Printer', 'CPU', 'Scanner'], correctAnswer: 0 },
    { question: 'A computer cannot boot if it does not have which of the following?', options: ['Compiler', 'Loader', 'Operating System', 'Assembler'], correctAnswer: 2 },
    { question: 'Which of the following is a temporary storage area?', options: ['RAM', 'ROM', 'Hard Disk', 'SSD'], correctAnswer: 0 },
    { question: 'Which device is used to scan physical documents into digital format?', options: ['Printer', 'Plotter', 'Scanner', 'Projector'], correctAnswer: 2 }
  ],

  'Windows': [
    { question: 'What is the shortcut key to permanently delete a file?', options: ['Ctrl+D', 'Delete', 'Shift+Delete', 'Alt+Delete'], correctAnswer: 2 },
    { question: 'What is the shortcut key to rename a selected folder or file?', options: ['F1', 'F2', 'F3', 'F5'], correctAnswer: 1 },
    { question: 'What is the shortcut key to refresh the active desktop or window?', options: ['F2', 'F3', 'F5', 'F8'], correctAnswer: 2 },
    { question: 'Which shortcut key is used to open the Task Manager in Windows?', options: ['Ctrl+Alt+Del', 'Ctrl+Shift+Esc', 'Alt+F4', 'Win+D'], correctAnswer: 1 },
    { question: 'Which shortcut key displays the desktop instantly?', options: ['Win+D', 'Win+E', 'Win+R', 'Win+L'], correctAnswer: 0 },
    { question: 'What is the shortcut key to close the active window or shut down Windows?', options: ['Alt+F4', 'Ctrl+W', 'Win+X', 'Ctrl+F4'], correctAnswer: 0 },
    { question: 'Which program in Windows is used to manage files and folders?', options: ['Internet Explorer', 'Control Panel', 'File Explorer', 'Task Manager'], correctAnswer: 2 },
    { question: 'What is the default web browser in Windows 10 and 11?', options: ['Google Chrome', 'Microsoft Edge', 'Mozilla Firefox', 'Safari'], correctAnswer: 1 },
    { question: 'Which tool in Windows is used to capture a screenshot?', options: ['Paint', 'Snipping Tool', 'WordPad', 'Notepad'], correctAnswer: 1 },
    { question: 'What is the shortcut to open the Run dialog box?', options: ['Win+R', 'Win+Run', 'Ctrl+R', 'Alt+R'], correctAnswer: 0 },
    { question: 'Where are deleted files stored in Windows before permanent deletion?', options: ['Control Panel', 'Recycle Bin', 'My Documents', 'System Restore'], correctAnswer: 1 },
    { question: 'What is the shortcut key to lock your Windows computer?', options: ['Win+L', 'Win+Lock', 'Ctrl+Alt+L', 'Ctrl+L'], correctAnswer: 0 },
    { question: 'Which shortcut key is used to undo the last action in Windows?', options: ['Ctrl+Z', 'Ctrl+Y', 'Ctrl+X', 'Ctrl+U'], correctAnswer: 0 },
    { question: 'Which key is used to open the Start menu in Windows?', options: ['Windows Key', 'Alt', 'Ctrl', 'Shift'], correctAnswer: 0 },
    { question: 'Which shortcut key is used to search for files in File Explorer?', options: ['Ctrl+F', 'Ctrl+H', 'Ctrl+G', 'Ctrl+D'], correctAnswer: 0 },
    { question: 'What is the shortcut key to create a new folder in File Explorer?', options: ['Ctrl+Shift+N', 'Ctrl+N', 'Alt+Shift+N', 'Ctrl+Shift+F'], correctAnswer: 0 },
    { question: 'Which Windows utility is used to uninstall programs?', options: ['Taskbar', 'Device Manager', 'Control Panel', 'Disk Cleanup'], correctAnswer: 2 },
    { question: 'What is the shortcut key to cycle through open applications?', options: ['Alt+Tab', 'Ctrl+Tab', 'Win+Tab', 'Alt+Space'], correctAnswer: 0 },
    { question: 'Which file format is used for Windows executable programs?', options: ['.docx', '.xlsx', '.exe', '.pdf'], correctAnswer: 2 },
    { question: 'Which shortcut opens the File Explorer directly?', options: ['Win+E', 'Win+F', 'Win+D', 'Win+C'], correctAnswer: 0 }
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
    { question: 'Which shortcut key is used to underline text?', options: ['Ctrl+L', 'Ctrl+U', 'Ctrl+I', 'Ctrl+P'], correctAnswer: 1 },
    { question: 'What is the shortcut key to align text to the center?', options: ['Ctrl+E', 'Ctrl+C', 'Ctrl+L', 'Ctrl+R'], correctAnswer: 0 },
    { question: 'What is the shortcut key to justify paragraph alignment?', options: ['Ctrl+J', 'Ctrl+L', 'Ctrl+R', 'Ctrl+E'], correctAnswer: 0 },
    { question: 'Which option in MS Word is used to insert pre-designed decorative text?', options: ['SmartArt', 'WordArt', 'ClipArt', 'TextBox'], correctAnswer: 1 },
    { question: 'What is the default font in MS Word 2016 and newer?', options: ['Times New Roman', 'Arial', 'Calibri', 'Courier New'], correctAnswer: 2 },
    { question: 'Which tool is used to find synonyms and antonyms in MS Word?', options: ['Spelling & Grammar', 'Thesaurus', 'Translate', 'Word Count'], correctAnswer: 1 },
    { question: 'What is the shortcut key to insert a page break in MS Word?', options: ['Ctrl+Enter', 'Alt+Enter', 'Shift+Enter', 'Ctrl+Shift+Enter'], correctAnswer: 0 },
    { question: 'Which view shows how a document will look when printed?', options: ['Web Layout', 'Draft', 'Outline', 'Print Layout'], correctAnswer: 3 },
    { question: 'Which option allows you to send a single document to multiple recipients?', options: ['Mail Merge', 'Track Changes', 'Macros', 'Hyperlink'], correctAnswer: 0 },
    { question: 'What is the shortcut key to print a document?', options: ['Ctrl+P', 'Ctrl+S', 'Ctrl+N', 'Ctrl+R'], correctAnswer: 0 }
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
    { question: 'Which of the following functions finds the maximum value in a range?', options: ['MAX', 'MIN', 'MAXIMUM', 'HIGH'], correctAnswer: 0 },
    { question: 'Which of the following functions finds the minimum value in a range?', options: ['MIN', 'MAX', 'MINIMUM', 'LOW'], correctAnswer: 0 },
    { question: 'How are columns labeled in an MS Excel worksheet?', options: ['1, 2, 3...', 'A, B, C...', 'A1, A2...', 'I, II, III...'], correctAnswer: 1 },
    { question: 'How are rows labeled in an MS Excel worksheet?', options: ['A, B, C...', '1, 2, 3...', 'A1, B1...', 'I, II...'], correctAnswer: 1 },
    { question: 'What is the shortcut key to edit the active cell?', options: ['F1', 'F2', 'F4', 'F5'], correctAnswer: 1 },
    { question: 'Which feature in Excel is used to filter and summarize large amounts of data?', options: ['Pivot Table', 'VLOOKUP', 'Conditional Formatting', 'Macro'], correctAnswer: 0 },
    { question: 'Which function looks for a value in the leftmost column of a table and returns a value in the same row?', options: ['HLOOKUP', 'VLOOKUP', 'LOOKUP', 'MATCH'], correctAnswer: 1 },
    { question: 'What is the shortcut key to insert a new worksheet?', options: ['Shift+F11', 'Ctrl+N', 'Alt+I', 'Ctrl+W'], correctAnswer: 0 },
    { question: 'Which feature is used to change cell colors automatically based on their values?', options: ['Conditional Formatting', 'Cell Styles', 'Format Painter', 'AutoFormat'], correctAnswer: 0 },
    { question: 'Which formula represents absolute cell reference?', options: ['A1', '$A1', 'A$1', '$A$1'], correctAnswer: 3 }
  ],

  'MS PowerPoint': [
    { question: 'What is the default file extension of an MS PowerPoint presentation?', options: ['.docx', '.xlsx', '.pptx', '.pdf'], correctAnswer: 2 },
    { question: 'Which shortcut key starts the slide show from the first slide?', options: ['F2', 'F5', 'F7', 'F9'], correctAnswer: 1 },
    { question: 'Which shortcut key starts the slide show from the current slide?', options: ['Shift+F5', 'Ctrl+F5', 'Alt+F5', 'F8'], correctAnswer: 0 },
    { question: 'MS PowerPoint is primarily used for which of the following?', options: ['Word Processing', 'Presentations', 'Programming', 'Database Management'], correctAnswer: 1 },
    { question: 'What is the shortcut key to insert a new slide in PowerPoint?', options: ['Ctrl+M', 'Ctrl+N', 'Ctrl+S', 'Ctrl+D'], correctAnswer: 0 },
    { question: 'Which feature controls how slides transition from one to the next?', options: ['Animations', 'Transitions', 'Slide Master', 'Design Themes'], correctAnswer: 1 },
    { question: 'Which feature controls how individual objects animate on a slide?', options: ['Transitions', 'Animations', 'Slide Show', 'Custom Shows'], correctAnswer: 1 },
    { question: 'What is the shortcut key to duplicate a selected slide or object?', options: ['Ctrl+D', 'Ctrl+C', 'Ctrl+M', 'Ctrl+N'], correctAnswer: 0 },
    { question: 'Which view displays all slides of the presentation as thumbnails?', options: ['Slide Sorter View', 'Outline View', 'Normal View', 'Reading View'], correctAnswer: 0 },
    { question: 'Which key can be used to stop or exit a slide show?', options: ['Esc', 'Enter', 'Space', 'Shift'], correctAnswer: 0 },
    { question: 'What is the main template that controls the global layout of all slides?', options: ['Slide Master', 'Handout Master', 'Design Template', 'Slide Sorter'], correctAnswer: 0 },
    { question: 'Which option is used to insert audio or video into a slide?', options: ['Hyperlink', 'Media', 'WordArt', 'SmartArt'], correctAnswer: 1 },
    { question: 'What is the maximum zoom percentage in MS PowerPoint?', options: ['100%', '200%', '300%', '400%'], correctAnswer: 3 },
    { question: 'Which of the following is NOT a transition effect?', options: ['Fade', 'Wipe', 'Bounce', 'Split'], correctAnswer: 2 },
    { question: 'Which option in PowerPoint is used to present slides to a remote audience online?', options: ['Custom Slide Show', 'Present Online', 'Rehearse Timings', 'Set Up Slide Show'], correctAnswer: 1 },
    { question: 'What are pre-designed templates containing color schemes and layouts called?', options: ['Themes', 'Master Slides', 'Animations', 'Handouts'], correctAnswer: 0 },
    { question: 'Which shortcut key is used to open an existing presentation?', options: ['Ctrl+O', 'Ctrl+P', 'Ctrl+N', 'Ctrl+S'], correctAnswer: 0 },
    { question: 'Which area is used to type notes for the presenter that are hidden from the audience?', options: ['Notes Pane', 'Comments Pane', 'Slide Master', 'Handout View'], correctAnswer: 0 },
    { question: 'What is the default slide orientation in MS PowerPoint?', options: ['Portrait', 'Landscape', 'Vertical', 'Square'], correctAnswer: 1 },
    { question: 'Which option allows you to set automated timings for your slides?', options: ['Rehearse Timings', 'Slide Transition', 'Custom Animation', 'Record Slide Show'], correctAnswer: 0 }
  ],

  'MS Publisher': [
    { question: 'What is the primary purpose of MS Publisher?', options: ['Spreadsheet Calculation', 'Desktop Publishing', 'Web Browsing', 'Database Programming'], correctAnswer: 1 },
    { question: 'Which of the following documents is best created using MS Publisher?', options: ['Mathematical Equation', 'Database Table', 'Brochures & Newsletters', 'Plain Text File'], correctAnswer: 2 },
    { question: 'What is the default file extension for MS Publisher documents?', options: ['.docx', '.pptx', '.pub', '.pdf'], correctAnswer: 2 },
    { question: 'Which Microsoft Office suite contains Publisher?', options: ['MS Publisher is part of Microsoft Office Professional', 'MS Publisher is part of Office Home & Student', 'Publisher is not part of Office', 'Publisher is an Apple software'], correctAnswer: 0 },
    { question: 'What is the shortcut key to insert a new text box in MS Publisher?', options: ['Ctrl+T', 'Ctrl+Shift+T', 'Ctrl+Alt+T', 'No default shortcut, selected from ribbon'], correctAnswer: 3 },
    { question: 'Which layout guidelines in Publisher help you align objects precisely?', options: ['Ruler Guides & Grid Guides', 'Margins', 'Themes', 'Templates'], correctAnswer: 0 },
    { question: 'What is the default layout view of MS Publisher?', options: ['Print Layout', 'Web Layout', 'Normal Page View', 'Single Page View'], correctAnswer: 2 },
    { question: 'Which option is used to repeat content across multiple pages of a publication?', options: ['Master Pages', 'Page Templates', 'Page Styles', 'Page Layout'], correctAnswer: 0 },
    { question: 'Which feature in Publisher allows you to automatically insert a placeholders name or address?', options: ['Mail Merge', 'AutoCorrect', 'Track Changes', 'Macros'], correctAnswer: 0 },
    { question: 'Can you export MS Publisher files directly to PDF format?', options: ['Yes', 'No', 'Only with external tools', 'Only to DOCX'], correctAnswer: 0 },
    { question: 'Which option allows you to change the color scheme of the entire publication instantly?', options: ['Color Schemes', 'Page Color', 'Themes', 'Design Builder'], correctAnswer: 0 },
    { question: 'What is the collection of pre-defined publication templates called?', options: ['Templates Gallery', 'Catalog', 'Wizard', 'Layout Board'], correctAnswer: 1 },
    { question: 'What is the process of arranging text and images on a page called?', options: ['Desktop Publishing', 'Word Processing', 'Graphics Designing', 'Data Management'], correctAnswer: 0 },
    { question: 'Which option is used to link two text boxes so that text flows from one to another?', options: ['Link Text Boxes', 'Group Text Boxes', 'Merge Text', 'Flow Link'], correctAnswer: 0 },
    { question: 'Which of the following is NOT a Publisher publication type?', options: ['Banners', 'Flyers', 'Pivot Charts', 'Postcards'], correctAnswer: 2 },
    { question: 'Which tool in Publisher checks for potential issues before printing?', options: ['Design Checker', 'Spelling & Grammar', 'Format Painter', 'Grid Alignment'], correctAnswer: 0 },
    { question: 'Can you insert interactive forms in MS Publisher documents directly?', options: ['Yes', 'No', 'Only in special templates', 'Only in print view'], correctAnswer: 1 },
    { question: 'What is the area around the page where you can temporarily place objects called?', options: ['Scratch Area', 'Clipboard', 'Workspace', 'Ruler Board'], correctAnswer: 0 },
    { question: 'Which option allows you to group multiple shapes together as a single object?', options: ['Group', 'Merge', 'Combine', 'Unite'], correctAnswer: 0 },
    { question: 'What is the shortcut key to save a publication?', options: ['Ctrl+S', 'Ctrl+P', 'Ctrl+A', 'Ctrl+X'], correctAnswer: 0 }
  ],

  'Hardware Basics': [
    { question: 'Which type of memory is RAM?', options: ['Permanent Memory', 'Temporary (Volatile) Memory', 'External Memory', 'Secondary Memory'], correctAnswer: 1 },
    { question: 'What is the full form of ROM?', options: ['Read Only Memory', 'Random Office Memory', 'Real Output Memory', 'Read Open Memory'], correctAnswer: 0 },
    { question: 'What is the full form of HDD?', options: ['Hard Disk Drive', 'High Disk Device', 'Hard Data Drive', 'Heavy Disk Drive'], correctAnswer: 0 },
    { question: 'How is the speed of SSD compared to a standard HDD?', options: ['SSD is slower', 'SSD has equal speed', 'SSD is significantly faster', 'SSD is not a storage device'], correctAnswer: 2 },
    { question: 'What is the main circuit board inside a computer called?', options: ['Motherboard', 'CPU', 'Power Supply', 'Sound Card'], correctAnswer: 0 },
    { question: 'What does USB stand for?', options: ['Universal Serial Bus', 'Ultra Speed Bus', 'United System Bus', 'Universal System Box'], correctAnswer: 0 },
    { question: 'Which component is responsible for powering the entire computer system?', options: ['SMPS (Power Supply)', 'Motherboard', 'CPU', 'SMART card'], correctAnswer: 0 },
    { question: 'What is the full form of SMPS?', options: ['Switch Mode Power Supply', 'Simple Mode Power Supply', 'System Management Power Supply', 'Serial Mode Power Supply'], correctAnswer: 0 },
    { question: 'Which computer component cools down the CPU to prevent overheating?', options: ['Heat Sink and Fan', 'Power Supply', 'Cabinet Case', 'Sound Card'], correctAnswer: 0 },
    { question: 'What does BIOS stand for?', options: ['Basic Input Output System', 'Binary Input Output System', 'Basic Instruction Output System', 'Board Input Output System'], correctAnswer: 0 },
    { question: 'Which secondary storage device uses magnetic platters to read/write data?', options: ['Hard Disk Drive (HDD)', 'Solid State Drive (SSD)', 'Pen Drive', 'SD Card'], correctAnswer: 0 },
    { question: 'Which component performs all mathematical and logical calculations?', options: ['CPU', 'RAM', 'SMPS', 'Motherboard'], correctAnswer: 0 },
    { question: 'Which of the following ports is used to connect a monitor to a PC?', options: ['HDMI/VGA', 'USB', 'Ethernet (RJ45)', 'Audio Jack'], correctAnswer: 0 },
    { question: 'What is the full form of GPU?', options: ['Graphics Processing Unit', 'General Processing Unit', 'Grid Power Unit', 'Graphics Power Unit'], correctAnswer: 0 },
    { question: 'Which of the following is non-volatile memory?', options: ['RAM', 'ROM', 'L1 Cache', 'L2 Cache'], correctAnswer: 1 },
    { question: 'Which component is used to store temporary data for immediate CPU processing?', options: ['RAM', 'SSD', 'HDD', 'CD-ROM'], correctAnswer: 0 },
    { question: 'What is the small battery on the motherboard that keeps track of date and time?', options: ['CMOS Battery', 'AAA Battery', 'Lithium SMPS', 'SMPS Battery'], correctAnswer: 0 },
    { question: 'What is the full form of CMOS?', options: ['Complementary Metal-Oxide-Semiconductor', 'Computer Management Operating System', 'Common Memory Operating System', 'Control Main Operating System'], correctAnswer: 0 },
    { question: 'What type of connector is used for wired internet networks?', options: ['RJ45 (Ethernet)', 'RJ11 (Telephone)', 'USB-C', 'HDMI'], correctAnswer: 0 },
    { question: 'Which card handles audio signals inside a computer?', options: ['Sound Card', 'Graphics Card', 'Network Card', 'Motherboard'], correctAnswer: 0 }
  ],

  'Internet': [
    { question: 'What is the full form of WWW?', options: ['World Wide Web', 'World Web Work', 'Wide Web World', 'Web Wide Work'], correctAnswer: 0 },
    { question: 'Which of the following is a web browser?', options: ['Google Chrome', 'Microsoft Excel', 'MS Word', 'Adobe Photoshop'], correctAnswer: 0 },
    { question: 'Which symbol is mandatory in an email address?', options: ['#', '@', '&', '%'], correctAnswer: 1 },
    { question: 'Which of the following is a search engine?', options: ['Windows 10', 'Google', 'MS Excel', 'Linux'], correctAnswer: 1 },
    { question: 'What does URL stand for?', options: ['Uniform Resource Locator', 'Universal Resource Link', 'User Reference Link', 'Uniform Record Link'], correctAnswer: 0 },
    { question: 'What does HTTP stand for?', options: ['Hypertext Transfer Protocol', 'Hypertext Tool Protocol', 'High Transfer Text Protocol', 'Home Tool Transfer Protocol'], correctAnswer: 0 },
    { question: 'Which protocol is used to send secure, encrypted web traffic?', options: ['HTTP', 'HTTPS', 'FTP', 'SMTP'], correctAnswer: 1 },
    { question: 'What does IP stand for in IP Address?', options: ['Internet Protocol', 'Intranet Protocol', 'Internal Protocol', 'Interactive Protocol'], correctAnswer: 0 },
    { question: 'Which device connects your local computer network to the internet?', options: ['Router/Modem', 'Switch', 'SMPS', 'Motherboard'], correctAnswer: 0 },
    { question: 'What is a website\'s main or opening page called?', options: ['Home Page', 'Web Page', 'Search Page', 'Index Book'], correctAnswer: 0 },
    { question: 'What does FTP stand for?', options: ['File Transfer Protocol', 'File Tool Protocol', 'Fast Transfer Protocol', 'Format Transfer Protocol'], correctAnswer: 0 },
    { question: 'Which protocol is primarily used for sending email messages?', options: ['SMTP', 'POP3', 'FTP', 'HTTP'], correctAnswer: 0 },
    { question: 'What is the full form of SMTP?', options: ['Simple Mail Transfer Protocol', 'Secure Mail Transfer Protocol', 'System Mail Transfer Protocol', 'Simple Message Transfer Protocol'], correctAnswer: 0 },
    { question: 'Which of the following is a wireless network technology?', options: ['Wi-Fi', 'Ethernet', 'Fiber Optics', 'Coaxial Cable'], correctAnswer: 0 },
    { question: 'What is the full form of Wi-Fi?', options: ['Wireless Fidelity', 'Wireless Fiber', 'Wired Fidelity', 'Wireless Finder'], correctAnswer: 0 },
    { question: 'What is the software used to search and display web pages called?', options: ['Web Browser', 'Web Server', 'Search Engine', 'Website Builder'], correctAnswer: 0 },
    { question: 'Which domain extension is typically reserved for non-profit organizations?', options: ['.org', '.com', '.gov', '.net'], correctAnswer: 0 },
    { question: 'Which domain extension is typically reserved for government entities?', options: ['.gov', '.com', '.org', '.edu'], correctAnswer: 0 },
    { question: 'What is the process of copying files from a remote server to your local PC?', options: ['Downloading', 'Uploading', 'Caching', 'Streaming'], correctAnswer: 0 },
    { question: 'What is the process of sending files from your local PC to a remote server?', options: ['Uploading', 'Downloading', 'Streaming', 'Caching'], correctAnswer: 0 }
  ],

  'Tally': [
    { question: 'What is the primary purpose of Tally software?', options: ['Graphic Designing', 'Financial Accounting', 'Web Development', 'Video Editing'], correctAnswer: 1 },
    { question: 'Which menu option is used to create a new company in Tally?', options: ['Company Info > Create Company', 'Gateway of Tally > Ledger', 'F11 > Company', 'Import Data'], correctAnswer: 0 },
    { question: 'What is the shortcut key to enter transactions in Tally?', options: ['F1', 'F2', 'F11', 'V (Vouchers)'], correctAnswer: 3 },
    { question: 'What is the shortcut key for a Purchase Voucher in Tally?', options: ['F9', 'F8', 'F5', 'F4'], correctAnswer: 0 },
    { question: 'What is the shortcut key for a Sales Voucher in Tally?', options: ['F8', 'F9', 'F5', 'F4'], correctAnswer: 0 },
    { question: 'What is the shortcut key for a Payment Voucher in Tally?', options: ['F5', 'F6', 'F7', 'F8'], correctAnswer: 0 },
    { question: 'What is the shortcut key for a Receipt Voucher in Tally?', options: ['F6', 'F5', 'F9', 'F7'], correctAnswer: 0 },
    { question: 'What is the shortcut key for a Contra Voucher in Tally?', options: ['F4', 'F5', 'F6', 'F7'], correctAnswer: 0 },
    { question: 'Contra Vouchers are primarily used for which transactions?', options: ['Cash deposit/withdrawal from bank', 'Sales return', 'Credit purchase', 'Indirect expenses'], correctAnswer: 0 },
    { question: 'What is the default ledger group for a bank account in Tally?', options: ['Bank Accounts', 'Cash-in-hand', 'Current Liabilities', 'Direct Incomes'], correctAnswer: 0 },
    { question: 'Which shortcut key is used to view configuration settings in Tally?', options: ['F12', 'F11', 'Alt+F1', 'Ctrl+Alt+C'], correctAnswer: 0 },
    { question: 'Which shortcut key is used to view company features in Tally?', options: ['F11', 'F12', 'Alt+F2', 'Ctrl+F11'], correctAnswer: 0 },
    { question: 'What is the default ledger group for Salary Account in Tally?', options: ['Direct Expenses', 'Indirect Expenses', 'Current Assets', 'Capital Account'], correctAnswer: 1 },
    { question: 'Which voucher type is used to record sales returns in Tally?', options: ['Credit Note', 'Debit Note', 'Journal', 'Sales Voucher'], correctAnswer: 0 },
    { question: 'Which voucher type is used to record purchase returns in Tally?', options: ['Debit Note', 'Credit Note', 'Journal', 'Purchase Voucher'], correctAnswer: 0 },
    { question: 'What is the shortcut key to exit or quit Tally?', options: ['Ctrl+Q', 'Alt+F4', 'Esc', 'Ctrl+Shift+Q'], correctAnswer: 0 },
    { question: 'Which statement summarizes all assets, liabilities, and equity at a given date?', options: ['Balance Sheet', 'Profit & Loss A/C', 'Trial Balance', 'Day Book'], correctAnswer: 0 },
    { question: 'What is the full form of TDS in taxation?', options: ['Tax Deducted at Source', 'Total Deduction System', 'Tax Direct Source', 'Total Direct Sales'], correctAnswer: 0 },
    { question: 'Which shortcut key is used to print any report or voucher in Tally?', options: ['Alt+P', 'Ctrl+P', 'Alt+Print', 'Ctrl+Print'], correctAnswer: 0 },
    { question: 'What is the inbuilt list of predefined account groups in Tally?', options: ['28 groups', '15 groups', '34 groups', '20 groups'], correctAnswer: 0 }
  ],

  'HTML': [
    { question: 'What does HTML stand for?', options: ['HyperText Markup Language', 'High Text Modern Language', 'Hyper Transfer Modern Language', 'Home Tool Markup Language'], correctAnswer: 0 },
    { question: 'Which HTML tag is used for the largest heading?', options: ['<h1>', '<h6>', '<heading>', '<head>'], correctAnswer: 0 },
    { question: 'Which HTML tag is used to create a hyperlink?', options: ['<a>', '<link>', '<href>', '<url>'], correctAnswer: 0 },
    { question: 'Which HTML tag is used to display an image?', options: ['<img>', '<image>', '<pic>', '<src>'], correctAnswer: 0 },
    { question: 'Which tag is used to define a paragraph in HTML?', options: ['<p>', '<para>', '<text>', '<paragraph>'], correctAnswer: 0 },
    { question: 'What is the correct HTML tag to insert a line break?', options: ['<br>', '<lb>', '<break>', '<newline>'], correctAnswer: 0 },
    { question: 'Which attribute in an image tag specifies the source path of the image?', options: ['src', 'href', 'alt', 'path'], correctAnswer: 0 },
    { question: 'Which HTML tag is used to define an unordered list?', options: ['<ul>', '<ol>', '<li>', '<list>'], correctAnswer: 0 },
    { question: 'Which HTML tag is used to define an ordered list?', options: ['<ol>', '<ul>', '<li>', '<list>'], correctAnswer: 0 },
    { question: 'Which tag defines a single list item in a list?', options: ['<li>', '<item>', '<list-item>', '<it>'], correctAnswer: 0 },
    { question: 'Which tag defines a table row in an HTML table?', options: ['<tr>', '<td>', '<th>', '<table>'], correctAnswer: 0 },
    { question: 'Which tag defines a standard data cell in an HTML table?', options: ['<td>', '<tr>', '<th>', '<cell>'], correctAnswer: 0 },
    { question: 'What is the correct tag for making text bold in HTML?', options: ['<strong> or <b>', '<bold>', '<big>', '<font-bold>'], correctAnswer: 0 },
    { question: 'Which tag is used to create an interactive form?', options: ['<form>', '<input>', '<button>', '<submit>'], correctAnswer: 0 },
    { question: 'Which attribute is used to uniquely identify an element in HTML?', options: ['id', 'class', 'name', 'style'], correctAnswer: 0 },
    { question: 'Which attribute defines inline styles for an HTML element?', options: ['style', 'class', 'css', 'font'], correctAnswer: 0 },
    { question: 'Which tag contains meta-information and title of the document?', options: ['<head>', '<body>', '<html>', '<header>'], correctAnswer: 0 },
    { question: 'Which tag contains the visible contents of the web page?', options: ['<body>', '<head>', '<html>', '<content>'], correctAnswer: 0 },
    { question: 'How do you write a comment in HTML?', options: ['<!-- comment -->', '// comment', '/* comment */', '# comment'], correctAnswer: 0 },
    { question: 'What is the correct doctype declaration for HTML5?', options: ['<!DOCTYPE html>', '<!DOCTYPE HTML5>', '<!doctype HTML PUBLIC>', '<html>'], correctAnswer: 0 }
  ],

  'CSS': [
    { question: 'What does CSS stand for?', options: ['Cascading Style Sheets', 'Computer Style Sheets', 'Creative Style System', 'Colorful Style Sheets'], correctAnswer: 0 },
    { question: 'Which property is used to change the background color of an element in CSS?', options: ['background-color', 'color', 'bg-color', 'bgcolor'], correctAnswer: 0 },
    { question: 'Which CSS property is used to change the text color of an element?', options: ['color', 'text-color', 'font-color', 'font-style'], correctAnswer: 0 },
    { question: 'Which CSS property is used to change the font size of an element?', options: ['font-size', 'size', 'font-style', 'text-size'], correctAnswer: 0 },
    { question: 'Which CSS selector matches elements with a specific class attribute?', options: ['.classname', '#classname', 'classname', '*classname'], correctAnswer: 0 },
    { question: 'Which CSS selector matches an element with a specific id attribute?', options: ['#id', '.id', 'id', '*id'], correctAnswer: 0 },
    { question: 'What is the correct CSS syntax to make all paragraph elements bold?', options: ['p { font-weight: bold; }', 'p { text-weight: bold; }', 'p { font: bold; }', 'p { bold: true; }'], correctAnswer: 0 },
    { question: 'Which property is used to add space inside an elements border (inner spacing)?', options: ['padding', 'margin', 'border-spacing', 'outline'], correctAnswer: 0 },
    { question: 'Which property is used to add space outside an elements border (outer spacing)?', options: ['margin', 'padding', 'spacing', 'outline'], correctAnswer: 0 },
    { question: 'Which property is used to change the font family of an element?', options: ['font-family', 'font-style', 'typeface', 'font-name'], correctAnswer: 0 },
    { question: 'What is the default value of the position property in CSS?', options: ['static', 'relative', 'absolute', 'fixed'], correctAnswer: 0 },
    { question: 'Which property is used to align text to the center?', options: ['text-align: center;', 'align: center;', 'text-position: center;', 'justify: center;'], correctAnswer: 0 },
    { question: 'How do you write a comment in CSS?', options: ['/* comment */', '// comment', '<!-- comment -->', '# comment'], correctAnswer: 0 },
    { question: 'Which CSS property hides an element from the layout completely?', options: ['display: none;', 'visibility: hidden;', 'opacity: 0;', 'hide: true;'], correctAnswer: 0 },
    { question: 'Which property defines the thickness of an elements border?', options: ['border-width', 'border-style', 'border-color', 'thickness'], correctAnswer: 0 },
    { question: 'Which value of the display property enables a flexbox layout?', options: ['flex', 'grid', 'block', 'inline'], correctAnswer: 0 },
    { question: 'Which CSS property is used to make a bulleted list display without bullets?', options: ['list-style-type: none;', 'bullet-style: none;', 'list-type: empty;', 'text-decoration: none;'], correctAnswer: 0 },
    { question: 'Which property is used to round the corners of an element?', options: ['border-radius', 'corner-radius', 'border-style', 'round-corners'], correctAnswer: 0 },
    { question: 'Where is an external CSS style sheet linked in an HTML document?', options: ['Inside the <head> section', 'Inside the <body> section', 'At the very end of the document', 'In a separate text file without link'], correctAnswer: 0 },
    { question: 'Which property controls the stacking order of overlapping elements?', options: ['z-index', 'stack-order', 'index', 'position-stack'], correctAnswer: 0 }
  ],

  'JavaScript': [
    { question: 'Which of the following is correct JavaScript syntax to write "Hello World" to the console?', options: ['console.log("Hello World");', 'print("Hello World");', 'document.write("Hello World");', 'response.write("Hello World");'], correctAnswer: 0 },
    { question: 'Which keyword is used to declare a variable that can be reassigned in JavaScript?', options: ['let', 'const', 'var', 'let or var'], correctAnswer: 3 },
    { question: 'Which keyword is used to declare a block-scoped constant variable that cannot be reassigned?', options: ['const', 'let', 'var', 'static'], correctAnswer: 0 },
    { question: 'Which data type represents true or false values in JavaScript?', options: ['boolean', 'string', 'number', 'undefined'], correctAnswer: 0 },
    { question: 'Which symbol is used for single-line comments in JavaScript?', options: ['//', '/* */', '#', '<!-- -->'], correctAnswer: 0 },
    { question: 'What is the correct syntax for a standard function declaration in JavaScript?', options: ['function myFunction() {}', 'func myFunction() {}', 'def myFunction() {}', 'function:myFunction() {}'], correctAnswer: 0 },
    { question: 'How do you check if two variables have equal value and equal type (strict equality)?', options: ['===', '==', '=', 'equals()'], correctAnswer: 0 },
    { question: 'Which built-in method returns the length of a string in JavaScript?', options: ['length property', 'size()', 'getLength()', 'count()'], correctAnswer: 0 },
    { question: 'Which of the following creates an array in JavaScript?', options: ['let arr = [1, 2, 3];', 'let arr = {1, 2, 3};', 'let arr = (1, 2, 3);', 'let arr = "1, 2, 3";'], correctAnswer: 0 },
    { question: 'Which array method adds a new element to the end of an array?', options: ['push()', 'pop()', 'shift()', 'unshift()'], correctAnswer: 0 },
    { question: 'Which array method removes the last element from an array?', options: ['pop()', 'push()', 'shift()', 'unshift()'], correctAnswer: 0 },
    { question: 'How do you write a standard "if" condition in JavaScript?', options: ['if (x > y) {}', 'if x > y then {}', 'if x > y {}', 'if: x > y {}'], correctAnswer: 0 },
    { question: 'Which of the following represents a template literal string in JavaScript?', options: ['`text`', '"text"', "\'text\'", '/text/'], correctAnswer: 0 },
    { question: 'Which operator is used to perform addition or string concatenation?', options: ['+', '-', '*', '/'], correctAnswer: 0 },
    { question: 'Which built-in object is used to perform mathematical operations?', options: ['Math', 'Mathematics', 'Arithmetic', 'Number'], correctAnswer: 0 },
    { question: 'What is the correct way to parse a string into an integer in JavaScript?', options: ['parseInt("10")', 'Integer.parse("10")', 'String.toInt("10")', 'parse("10")'], correctAnswer: 0 },
    { question: 'Which event occurs when a user clicks on an HTML element?', options: ['onclick', 'onchange', 'onhover', 'onload'], correctAnswer: 0 },
    { question: 'How can you trigger an alert box in the browser?', options: ['alert("Message");', 'msgBox("Message");', 'prompt("Message");', 'confirm("Message");'], correctAnswer: 0 },
    { question: 'What does JSON stand for?', options: ['JavaScript Object Notation', 'Java Standard Object Name', 'JavaScript Online Network', 'Joint Server Object Notation'], correctAnswer: 0 },
    { question: 'What is the result of typeof null in JavaScript?', options: ['"object"', '"null"', '"undefined"', '"string"'], correctAnswer: 0 }
  ]
}

// Fallback questions for subjects not in the bank - varied and unique
export const FALLBACK_QUESTIONS = [
  { question: 'What is the full form of CPU in computers?', options: ['Central Processing Unit', 'Computer Print Unit', 'Control Power Unit', 'Central Print Unit'], correctAnswer: 0 },
  { question: 'Which storage device holds data permanently?', options: ['Monitor', 'Hard Disk', 'Keyboard', 'Mouse'], correctAnswer: 1 },
  { question: 'How many types of memory are there in a standard computer?', options: ['1 type', '2 types (Primary & Secondary)', '3 types', '4 types'], correctAnswer: 1 },
  { question: 'Which of the following is the smallest unit of computer data?', options: ['Bit', 'Byte', 'KB', 'MB'], correctAnswer: 0 },
  { question: '1 Byte is equal to how many bits?', options: ['4 bits', '8 bits', '16 bits', '32 bits'], correctAnswer: 1 },
  { question: 'What is a computer program?', options: ['Hardware', 'Software', 'Mouse', 'Keyboard'], correctAnswer: 1 },
  { question: 'Which language does the CPU understand natively?', options: ['Punjabi', 'English', 'Binary (0 and 1)', 'Hindi'], correctAnswer: 2 },
  { question: 'In what units is CPU speed measured?', options: ['KB', 'GHz', 'Volt', 'Watt'], correctAnswer: 1 },
  { question: 'What is the screen of a computer called?', options: ['Monitor', 'Printer', 'Scanner', 'Speaker'], correctAnswer: 0 },
  { question: 'A computer mouse is what type of device?', options: ['Input Device', 'Output Device', 'Storage', 'Software'], correctAnswer: 0 }
]

// Generate questions for a list of subjects - GUARANTEED NO DUPLICATES
export function generateQuestionsForSubjects(subjects: string[]): any[] {
  const questions: any[] = []
  const usedQuestions = new Set<string>() // Track used question texts
  let qNum = 0
  const MAX_QUESTIONS = 20

  // Calculate questions per subject (max 20 total)
  const qPerSubject = Math.max(1, Math.floor(MAX_QUESTIONS / subjects.length))

  for (const subject of subjects) {
    if (questions.length >= MAX_QUESTIONS) break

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

    // Shuffle and pick ONLY unique questions
    const shuffled = [...subjectQuestions].sort(() => Math.random() - 0.5)
    let picked = 0
    for (const q of shuffled) {
      if (picked >= qPerSubject || questions.length >= MAX_QUESTIONS) break
      // Skip if this question was already used
      if (usedQuestions.has(q.question)) continue
      usedQuestions.add(q.question)

      qNum++
      const correctText = q.options[q.correctAnswer]
      const shuffledOpts = [...q.options].sort(() => Math.random() - 0.5)
      const newCorrect = shuffledOpts.indexOf(correctText)

      questions.push({
        id: `q${qNum}`,
        question: q.question,
        options: shuffledOpts,
        correctAnswer: newCorrect,
        marks: Math.floor(100 / MAX_QUESTIONS),
      })
      picked++
    }
  }

  return questions
}
