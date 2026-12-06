export type QuestionSkill = 'grammar' | 'vocabulary' | 'reading' | 'listening' | 'pronunciation' | 'speaking'
export type QuestionLevel = 'beginner' | 'intermediate' | 'advanced'
export type LearningContentType =
  | 'question'
  | 'vocabulary'
  | 'listening'
  | 'pronunciation'
  | 'speaking'
  | 'conversation'
  | 'reading'
  | 'general'
   | 'test'

/**
 * Reading and general items are graded only inside a quiz attempt, where the
 * server owns the deadline and the answer key. They are deliberately excluded
 * here so the single-question endpoint cannot grade them outside that flow.
 */
export function isAnswerableContentType(contentType: LearningContentType): boolean {
  return contentType === 'question'
    || contentType === 'vocabulary'
    || contentType === 'listening'
    || contentType === 'test'
}

export interface QuestionBankItem {
  id: string
  contentType: LearningContentType
  skill: QuestionSkill
  level: QuestionLevel
  prompt: string
  options: string[]
  explanation: string
  tags: string[]
  title?: string
  word?: string
  meaning?: string
  example?: string
  ipa?: string
  tip?: string
  audioText?: string
  /** Pre-rendered model recording, served from the app's public audio bank. */
  audioUrl?: string
  /**
   * Listening items that share one recording carry the same set id. One
   * recording answers every question in its set, so the player is keyed by the
   * set instead of the question.
   */
  listeningSetId?: string
  listeningSetTitle?: string
  /** Position of this question inside its recording, starting at 0. */
  listeningSetOrder?: number
  listeningSetSize?: number
}

export interface QuestionAnswerInput {
  questionId: string
  selectedOption: number
  attemptId: string
}

export function validateQuestionAnswerInput(input: unknown):
  | { success: true; data: QuestionAnswerInput }
  | { success: false; issues: Array<{ path: string; message: string }> } {
  if (!input || typeof input !== 'object') {
    return { success: false, issues: [{ path: 'root', message: 'Answer payload is required' }] }
  }

  const value = input as Record<string, unknown>
  const issues: Array<{ path: string; message: string }> = []
  const questionId = typeof value.questionId === 'string' ? value.questionId.trim() : ''
  const attemptId = typeof value.attemptId === 'string' ? value.attemptId.trim() : ''
  const selectedOption = value.selectedOption

  if (!questionId || questionId.length > 128) issues.push({ path: 'questionId', message: 'Question id is required' })
  if (!attemptId || attemptId.length > 128) issues.push({ path: 'attemptId', message: 'Attempt id is required' })
  if (!Number.isInteger(selectedOption) || (selectedOption as number) < 0 || (selectedOption as number) > 20) {
    issues.push({ path: 'selectedOption', message: 'Selected option must be an integer from 0-20' })
  }

  if (issues.length > 0) return { success: false, issues }
  return { success: true, data: { questionId, attemptId, selectedOption: selectedOption as number } }
}
