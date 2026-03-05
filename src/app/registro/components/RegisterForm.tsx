'use client'
import { useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import { Camera, CheckCircle2, Loader2, Image as ImageIcon } from 'lucide-react'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
const supabase = createClient(supabaseUrl, supabaseAnonKey)

export default function RegisterForm({ campaignId, loading, setLoading, setSuccess, error, setError }: any) {
  const [formData, setFormData] = useState({ fullName: '', dni: '', phone: '' })
  const [file, setFile] = useState<File | null>(null)

  const compressImage = async (file: File): Promise<File> => {
    return new Promise((resolve) => {
      const img = new Image(); img.src = URL.createObjectURL(file)
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const MAX = 800; let w = img.width, h = img.height
        if (w > h && w > MAX) { h *= MAX / w; w = MAX } else if (h > MAX) { w *= MAX / h; h = MAX }
        canvas.width = w; canvas.height = h
        const ctx = canvas.getContext('2d')
        ctx?.drawImage(img, 0, 0, w, h)
        canvas.toBlob(b => resolve(new File([b!], 'v.webp', { type: 'image/webp' })), 'image/webp', 0.6)
      }
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); 
    setLoading(true); 
    setError('')

    if (!file) {
      setError('Por favor, sube la foto de tu voucher.')
      setLoading(false)
      return
    }

    try {
      const optimized = await compressImage(file)
      const path = `${campaignId}/registros_generales/${Date.now()}.webp`
      
      const { error: uploadError } = await supabase.storage
        .from('vouchers')
        .upload(path, optimized)

      if (uploadError) throw new Error('Error al subir la imagen')
      
      const { data: urlData } = supabase.storage.from('vouchers').getPublicUrl(path)

      const { error: insertError } = await supabase.from('registrations').insert({
        full_name: formData.fullName, 
        dni: formData.dni,
        phone: formData.phone,
        email: 'no-email@sorteo.com',
        voucher_url: urlData.publicUrl, 
        campaign_id: campaignId,
        store_id: null,
        prize_id: null
      })

      if (insertError) throw insertError
      setSuccess(true)
    } catch (err: any) { 
      console.error(err)
      setError('Hubo un error al procesar tu registro.') 
    } finally { 
      setLoading(false) 
    }
  }

  // Se redujo el py-2 a py-1.5 para quitar altura a las pills
  const pillInputStyle = "w-full px-6 py-1.5 rounded-full bg-transparent border-3 border-[#a2e71a] outline-none text-white font-bold focus:ring-2 focus:ring-[#a2e71a]/50 transition-all text-sm sm:text-base placeholder:text-white/40"

  return (
    <form onSubmit={handleSubmit} className="w-full bg-transparent flex flex-col gap-3">
      
      {/* CUADRO CONTENEDOR CON BORDE VERDE */}
      <div className="border-3 border-[#a2e71a] rounded-3xl bg-transparent p-3 sm:p-4 pt-4 space-y-3 sm:space-y-3 sm:pt-7 mb-5">
        <div className="text-left mb-2 sm:mb-4">
          {/* Se redujo el tamaño del título de text-xl a text-lg */}
          <h1 className='font-black text-lg uppercase'>1.Registrate para participar</h1>
          {/* Se redujo el tamaño del subtítulo a text-sm sm:text-base */}
          <p className="text-white font-bold text-sm sm:text-base leading-tight ">
            Llena con tus datos y participa <br /> por fabulosos premios
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-500/20 backdrop-blur-md text-white text-[10px] sm:text-xs font-bold rounded-2xl text-center border border-red-500/50">
            {error}
          </div>
        )}
        
        <div className="space-y-1">
          <label className="text-[12px] sm:text-[16px] font-bold text-white ml-1  tracking-wide">Nombres y Apellidos :</label>
          <input 
            type="text" required
            className={pillInputStyle}
            onChange={e => setFormData({...formData, fullName: e.target.value})}
          />
        </div>

        <div className="space-y-1">
          <label className="text-[12px] sm:text-[16px] font-bold text-white ml-1  tracking-wide">Número de DNI :</label>
          <input 
            type="tel" required maxLength={8}
            className={pillInputStyle}
            onChange={e => setFormData({...formData, dni: e.target.value.replace(/\D/g,'')})}
          />
        </div>

        <div className="space-y-1">
          <label className="text-[12px] sm:text-[16px] font-bold text-white ml-1  tracking-wide">Teléfono :</label>
          <input 
            type="tel" maxLength={9} required
            className={pillInputStyle}
            onChange={e => setFormData({...formData, phone: e.target.value.replace(/\D/g,'')})}
          />
        </div>

        <div className="space-y-1">
          <label className="text-[12px] sm:text-[16px] font-bold text-white ml-1  tracking-wide">Foto de voucher :</label>
          <label className={`flex items-center justify-between cursor-pointer ${pillInputStyle} ${file ? 'border-[#a2e71a]' : 'border-[#a2e71a]'}`}>
            <div className="flex items-center gap-3">
              {file ? <CheckCircle2 size={18} className="text-[#a2e71a]" /> : <Camera size={18} className="text-[#a2e71a]" />}
              <span className="text-xs sm:text-sm font-bold truncate max-w-[180px]">
                {file ? 'VOUCHER CARGADO' : 'SELECCIONAR ARCHIVO'}
              </span>
            </div>
            {!file && <ImageIcon size={16} className="text-[#a2e71a] opacity-70"/>}
            <input 
              type="file" 
              className="hidden" 
              accept="image/*" 
              capture="environment" 
              onChange={e => setFile(e.target.files?.[0] || null)} 
            />
          </label>
        </div>
      </div>
      {/* FIN DEL CUADRO CONTENEDOR */}

      {/* BOTÓN ENVIAR (AFUERA DEL CUADRO) */}
      <div className="justify-center flex">
        <button 
          type="submit" 
          disabled={loading || !file}
          className="w-40 sm:w-35 py-1.5 2 bg-black border-[3px] border-[#a2e71a] text-[#a2e71a] rounded-full font-black text-lg sm:text-xl shadow-[0_0_15px_rgba(162,231,26,0.2)] hover:bg-[#a2e71a] hover:text-black active:scale-95 transition-all disabled:opacity-90 disabled:grayscale uppercase tracking-tighter"
        >
          {loading ? <Loader2 className="animate-spin mx-auto" /> : 'ENVIAR'}
        </button>
      </div>
    </form>
  )
}