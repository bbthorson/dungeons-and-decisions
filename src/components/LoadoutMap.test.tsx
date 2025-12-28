import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import LoadoutMap from './LoadoutMap'

describe('LoadoutMap', () => {
  const mockMapping = [
    { category: 'Dining', cardName: 'Amex Gold', goalName: 'Tokyo Fund' },
    { category: 'Groceries', cardName: 'Amex Gold', goalName: 'Tokyo Fund' },
    { category: 'Travel', cardName: 'Chase Sapphire Preferred', goalName: 'Tokyo Fund' },
  ]

  it('should render all categories', () => {
    render(<LoadoutMap mapping={mockMapping} />)
    expect(screen.getByText(/Dining/i)).toBeInTheDocument()
    expect(screen.getByText(/Groceries/i)).toBeInTheDocument()
    expect(screen.getByText(/Travel/i)).toBeInTheDocument()
  })

  it('should display the card name and goal for each category', () => {
    render(<LoadoutMap mapping={mockMapping} />)
    expect(screen.getAllByText(/Amex Gold/i)).toHaveLength(2)
    expect(screen.getByText(/Chase Sapphire Preferred/i)).toBeInTheDocument()
    expect(screen.getAllByText(/Tokyo Fund/i)).toHaveLength(3)
  })

  it('should render default icon for unknown categories', () => {
    const unknownMapping = [{ category: 'Other', cardName: 'Card', goalName: 'Goal' }]
    render(<LoadoutMap mapping={unknownMapping} />)
    expect(screen.getByText(/Other/i)).toBeInTheDocument()
  })
})
