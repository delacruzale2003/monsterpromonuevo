import Image from 'next/image'

export default function StoreHeader() {
  return (
    <header className="text-center mb-0">
      {/* Se cambió el ancho fijo por un porcentaje con max-w y se quitó el height estricto */}
      <div className="rounded-[2rem] flex items-center justify-center mx-auto transform transition-transform duration-500 overflow-hidden p-2 w-[80%] max-w-[200px] sm:max-w-[224px]">
        <img 
          src="/logomonsteroxxo.png" 
          alt="Logo Monster OXXO" 
          className="w-full h-auto object-contain"
        />
      </div>
    </header>
  )
}