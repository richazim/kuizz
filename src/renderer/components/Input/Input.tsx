import './input.css'
import { ComponentPropsWithoutRef } from 'react'

// On étend les propriétés natives d'un input HTML pour garder toute la flexibilité
interface InputProps extends ComponentPropsWithoutRef<'input'> {
  // Vous pouvez ajouter des props personnalisées ici si besoin, par exemple :
  // label?: string;
}

export default function Input({ className = "", ...props }: InputProps) {
  return (
    <input
      className={`Input ${className}`}
      type="text"
      {...props} // Permet de passer id, value, onChange, placeholder, defaultValue, etc. dynamiquement
    />
  )
}
