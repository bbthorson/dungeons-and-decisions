import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import AssessmentForm from './AssessmentForm'

describe('AssessmentForm', () => {
  it('should render the initial question', () => {
    render(<AssessmentForm onComplete={vi.fn()} />)
    expect(screen.getByText(/Choose your operational archetype/i)).toBeInTheDocument()
  })

  it('should show character class options', () => {
    render(<AssessmentForm onComplete={vi.fn()} />)
    expect(screen.getByText(/Wizard/i)).toBeInTheDocument()
    expect(screen.getByText(/Paladin/i)).toBeInTheDocument()
    expect(screen.getByText(/Bard/i)).toBeInTheDocument()
  })

  it('should call onComplete when a race is selected', async () => {
    const onComplete = vi.fn()
    render(<AssessmentForm onComplete={onComplete} />)
    
    // Step 1: Select Class
    fireEvent.click(screen.getByText(/Wizard/i))
    
    // Step 2: Select Race
    const ancientButton = await screen.findByText(/Ancient/i)
    fireEvent.click(ancientButton)
    
    expect(onComplete).toHaveBeenCalledWith({
      class: 'Wizard',
      race: 'Ancient'
    })
  })
})
