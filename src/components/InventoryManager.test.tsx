import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import InventoryManager from './InventoryManager'

describe('InventoryManager', () => {
  const mockCards = [
    { id: '1', name: 'Amex Gold', issuer: 'Amex' },
  ]

  it('should render current inventory', () => {
    render(<InventoryManager initialCards={mockCards} onAddCard={vi.fn()} />)
    expect(screen.getByText(/Amex Gold/i)).toBeInTheDocument()
  })

  it('should call onAddCard when a new card is added', () => {
    const onAddCard = vi.fn()
    render(<InventoryManager initialCards={mockCards} onAddCard={onAddCard} />)
    
    fireEvent.change(screen.getByPlaceholderText(/Card Name/i), { target: { value: 'Sapphire Preferred' } })
    fireEvent.change(screen.getByPlaceholderText(/Issuer/i), { target: { value: 'Chase' } })
    fireEvent.click(screen.getByText(/Add to Arsenal/i))
    
    expect(onAddCard).toHaveBeenCalledWith(expect.objectContaining({
      name: 'Sapphire Preferred',
      issuer: 'Chase'
    }))
  })

  it('should not call onAddCard if name or issuer is empty', () => {
    const onAddCard = vi.fn()
    render(<InventoryManager initialCards={mockCards} onAddCard={onAddCard} />)
    
    fireEvent.click(screen.getByText(/Add to Arsenal/i))
    expect(onAddCard).not.toHaveBeenCalled()
  })

  it('should call onRemoveCard when remove button is clicked', () => {
    const onRemoveCard = vi.fn()
    render(<InventoryManager initialCards={mockCards} onAddCard={vi.fn()} onRemoveCard={onRemoveCard} />)
    
    fireEvent.click(screen.getByLabelText(/Remove Amex Gold/i))
    expect(onRemoveCard).toHaveBeenCalledWith('1')
  })
})
