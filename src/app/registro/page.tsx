'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Loader2, AlertCircle } from 'lucide-react'

// Sub-componentes
import StoreHeader from './components/StoreHeader'
import RegisterForm from './components/RegisterForm'
import SuccessView from './components/SuccessView'

export default function RegisterPage() {
  const CAMPAIGN_NAME = process.env.NEXT_PUBLIC_CAMPAIGN || 'x'

  const [campaignId, setCampaignId] = useState('')
  const [isValid, setIsValid] = useState<boolean | null>(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const initCampaign = async () => {
      const { data, error } = await supabase
        .from('campaigns')
        .select('id, is_active')
        .eq('name', CAMPAIGN_NAME)
        .single()

      if (error || !data || !data.is_active) {
        console.error("Campaña no encontrada o inactiva");
        setIsValid(false)
        return
      }

      setCampaignId(data.id)
      setIsValid(true)
    }

    initCampaign()
  }, [CAMPAIGN_NAME])

  // Pantalla de carga
  if (isValid === null) return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <Loader2 className="animate-spin text-white/50" size={40} />
    </div>
  )
  
  // Campaña no disponible
  if (isValid === false) return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6 text-white text-center">
      <AlertCircle size={64} className="mb-4 opacity-50" />
      <h1 className="text-2xl font-black uppercase tracking-tighter">Registro no disponible</h1>
      <p className="opacity-80">La campaña ha finalizado o el enlace es incorrecto.</p>
    </div>
  )

  return (
    // SE AGREGÓ EL FONDO GENERAL AQUÍ: bg-[url('/fondogris.png')] bg-cover bg-center bg-no-repeat
    <main className="min-h-screen bg-black bg-[url('/fondogris.png')] bg-cover bg-center bg-no-repeat flex items-center justify-center p-4 md:p-8 font-sans selection:bg-white/30">
      
      {/* CONTENEDOR MÓVIL (Mantiene proporción 9:16 estricta sin deformarse) */}
      <div className="relative w-full max-w-[400px] aspect-[9/16] animate-in fade-in zoom-in duration-500 mx-auto">
        
        {/* IMAGEN DE BORDE */}
        {/* bg-contain asegura que nunca se corte ni se estire */}
        <div 
          className="absolute inset-0 z-0 pointer-events-none bg-[url('/borde.png')] bg-contain bg-center bg-no-repeat"
        />

        {/* CONTENEDOR DEL FORMULARIO */}
        {/* Usamos absolute inset-0 para que se superponga a la imagen. 
            El padding (px-8 py-12) es clave: ajústalo dependiendo del grosor de tu borde.png */}
        <div className="absolute inset-0 z-10 flex flex-col px-10 py-12 sm:px-12 sm:py-14 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          
          {!success ? (
            <div key="register-form" className="flex flex-col h-full">
              <StoreHeader />
              <RegisterForm 
                campaignId={campaignId}
                setLoading={setLoading}
                loading={loading}
                setSuccess={setSuccess}
                setError={setError}
                error={error}
              />
            </div>
          ) : (
            <div key="success-view" className="flex-1 flex items-center justify-center h-full">
              <SuccessView />
            </div>
          )}

        </div>
      </div>
    </main>
  )
}