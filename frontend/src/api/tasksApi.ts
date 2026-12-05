import type { Task, Variant, VariantAnswer, VariantCheckResult, AnswerRecord } from '../types/models'

const MOCK_TASKS: Task[] = [
  { id: 'js1', type: 'test', topic: 'Основы JS', question: 'Какой оператор используется для строгого сравнения?', options: ['==', '===', '=', '!='], correctAnswer: 1, explanation: 'Оператор === сравнивает без приведения типов.' },
  { id: 'js2', type: 'test', topic: 'Основы JS', question: 'Что вернет typeof null?', options: ['null', 'object', 'undefined', 'number'], correctAnswer: 1, explanation: 'Это историческая особенность языка.' },
  { id: 'js3', type: 'theory', topic: 'Основы JS', question: 'Что такое замыкание?', correctAnswer: 'функция', explanation: 'Замыкание — это функция, которая запоминает лексическое окружение.' },
  { id: 'js4', type: 'test', topic: 'Основы JS', question: 'Как объявить константу?', options: ['var', 'let', 'const', 'define'], correctAnswer: 2, explanation: 'const создает переменную, которую нельзя переопределить.' },
  { id: 'js5', type: 'theory', topic: 'Основы JS', question: 'В чем разница между let и var?', correctAnswer: 'область', explanation: 'let имеет блочную область видимости, а var — функциональную.' },
  { id: 'node1', type: 'test', topic: 'Node.js', question: 'Какой модуль для работы с файлами?', options: ['fs', 'http', 'path', 'os'], correctAnswer: 0, explanation: 'Модуль fs (File System).' },
  { id: 'node2', type: 'theory', topic: 'Node.js', question: 'Что такое event loop?', correctAnswer: 'очередь', explanation: 'Event loop обрабатывает асинхронные операции.' },
  { id: 'node3', type: 'test', topic: 'Node.js', question: 'Какой модуль используется для создания сервера?', options: ['fs', 'http', 'url', 'net'], correctAnswer: 1, explanation: 'Модуль http позволяет создавать веб-серверы.' },
  { id: 'node4', type: 'test', topic: 'Node.js', question: 'Что такое npm?', options: ['Менеджер пакетов', 'База данных', 'Фреймворк', 'Компилятор'], correctAnswer: 0, explanation: 'Node Package Manager — менеджер пакетов.' },
  { id: 'db1', type: 'test', topic: 'Базы данных', question: 'Какой язык запросов используется в реляционных БД?', options: ['JS', 'Python', 'SQL', 'C++'], correctAnswer: 2, explanation: 'SQL — стандартный язык запросов.' },
  { id: 'db2', type: 'test', topic: 'Базы данных', question: 'Что из этого является СУБД?', options: ['MySQL', 'HTML', 'CSS', 'React'], correctAnswer: 0, explanation: 'MySQL — популярная реляционная СУБД.' },
  { id: 'db3', type: 'theory', topic: 'Базы данных', question: 'Что такое первичный ключ (Primary Key)?', correctAnswer: 'уникальный', explanation: 'Первичный ключ уникально идентифицирует запись в таблице.' },
  { id: 'db4', type: 'test', topic: 'Базы данных', question: 'Какой оператор используется для выборки данных?', options: ['INSERT', 'UPDATE', 'SELECT', 'DELETE'], correctAnswer: 2, explanation: 'SELECT используется для чтения данных.' }
]

const DB_KEYS = {
  VARIANTS: 'edu_gen_variants',
  RESULTS: 'edu_gen_results'
}

const getDb = <T,>(key: string): T[] => {
  try {
    const data = localStorage.getItem(key)

    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

const saveDb = <T,>(key: string, data: T[]) => {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch {
    // silent
  }
}

export const tasksApi = {
  getAllTasks: (): Task[] => MOCK_TASKS,

  createVariant: (title: string, taskIds: string[]): Variant => {
    const selectedTasks = MOCK_TASKS.filter(t => taskIds.includes(t.id))
    const tasksWithUniqueIds = selectedTasks.map(t => ({
      ...t,
      id: `${t.id}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`
    }))
    const variant: Variant = {
      id: Date.now().toString(),
      title: title || 'Новый вариант',
      topic: 'Смешанный',
      tasks: tasksWithUniqueIds
    }
    const variants = getDb<Variant>(DB_KEYS.VARIANTS)

    variants.push(variant)
    saveDb(DB_KEYS.VARIANTS, variants)

    return variant
  },
  generateRandomVariant: (title: string, count: number): Variant => {
    // Перемешиваем массив
    const shuffled = [...MOCK_TASKS].sort(() => 0.5 - Math.random())
    // Берем нужное количество (защита от превышения лимита)
    const selectedTasks = shuffled.slice(0, Math.min(count, MOCK_TASKS.length))
    
    const tasksWithUniqueIds = selectedTasks.map(t => ({
      ...t,
      id: `${t.id}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`
    }))
    
    const variant: Variant = {
      id: Date.now().toString(),
      title: title || 'Случайный вариант',
      topic: 'Смешанный',
      tasks: tasksWithUniqueIds
    }

    const variants = getDb<Variant>(DB_KEYS.VARIANTS)

    variants.push(variant)
    saveDb(DB_KEYS.VARIANTS, variants)
    
    return variant
  },
  
  getAllVariants: (): Variant[] => getDb<Variant>(DB_KEYS.VARIANTS),

  getVariant: (id: string): Variant | null => {
    const variants = getDb<Variant>(DB_KEYS.VARIANTS)

    return variants.find(v => v.id === id) || null
  },

  checkVariant: (answer: VariantAnswer): Promise<VariantCheckResult> => {
    return new Promise((resolve) => {
      const variant = tasksApi.getVariant(answer.variantId)

      if (!variant) return resolve({ totalTasks: 0, correctTasks: 0, details: [] })

      let correctTasks = 0
      const details = variant.tasks.map(task => {
        const studentAnswer = (answer.answers[task.id] || '').trim()
        let isCorrect = false
        let finalExplanation = task.explanation

        if (studentAnswer === '') {
          isCorrect = false
          finalExplanation = `Ответ не был дан. ${task.explanation}`
        } else if (task.type === 'test') {
          isCorrect = String(task.correctAnswer) === studentAnswer
        } else {
          if (studentAnswer.length < 15) {
            isCorrect = false
            finalExplanation = `Ответ слишком короткий. Раскройте тему подробнее. ${task.explanation}`
          } else {
            isCorrect = studentAnswer.toLowerCase().includes(String(task.correctAnswer).toLowerCase())

            if (!isCorrect) {
              finalExplanation = `В ответе отсутствует ключевое слово. ${task.explanation}`
            }
          }
        }

        if (isCorrect) correctTasks++

        return {
          taskId: task.id,
          taskQuestion: task.question,
          taskType: task.type,
          options: task.options,
          studentAnswer,
          correctAnswer: task.correctAnswer,
          correct: isCorrect,
          explanation: finalExplanation
        }
      })

      const result: VariantCheckResult = { totalTasks: variant.tasks.length, correctTasks, details }

      const results = getDb<AnswerRecord>(DB_KEYS.RESULTS)

      results.push({
        id: Date.now().toString(),
        variantTitle: variant.title,
        studentName: answer.studentName,
        result
      })
      saveDb(DB_KEYS.RESULTS, results)

      setTimeout(() => resolve(result), 300)
    })
  },

  getResults: (): AnswerRecord[] => {
    const data = getDb<AnswerRecord>(DB_KEYS.RESULTS)

    return data.filter((item) => item && item.result && typeof item.result.correctTasks === 'number')
  },

  // НОВЫЙ МЕТОД: изменение оценки преподавателем
  updateStudentResult: (recordId: string, taskId: string, newCorrect: boolean): AnswerRecord[] => {
    const results = getDb<AnswerRecord>(DB_KEYS.RESULTS)
    const record = results.find(r => r.id === recordId)
    
    if (record) {
      const detail = record.result.details.find(d => d.taskId === taskId)

      if (detail) {
        detail.correct = newCorrect
        record.result.correctTasks = record.result.details.filter(d => d.correct).length
        saveDb(DB_KEYS.RESULTS, results)
      }
    }

    return tasksApi.getResults()
  }
}