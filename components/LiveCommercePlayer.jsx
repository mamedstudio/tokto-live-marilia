'use client';
import { useState } from 'react';

export default function LiveCommercePlayer() {
  const [produtoAtivo, setProdutoAtivo] = useState(null);
  const youtubeLiveId = "jfKfPfyJRdk";

  return (
    <div className="relative w-full max-w-md mx-auto aspect-[9/16] bg-black rounded-xl overflow-hidden shadow-2xl">
      <iframe
        className="absolute inset-0 w-full h-full"
        src={`https://www.youtube.com/embed/${youtubeLiveId}?autoplay=1&mute=1&controls=1`}
        title="Live YouTube"
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />

      {produtoAtivo && (
        <div className="absolute bottom-20 left-4 right-4 bg-white/95 backdrop-blur-sm rounded-lg p-4 shadow-lg border border-green-500">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs font-bold text-green-600 bg-green-100 px-2 py-0.5 rounded">
                AO VIVO • Restam {produtoAtivo.estoque} un.
              </span>
              <h3 className="font-bold text-gray-900 mt-1">{produtoAtivo.nome}</h3>
              <p className="text-sm text-gray-500 line-through">R$ {produtoAtivo.precoOriginal}</p>
              <p className="text-xl font-extrabold text-green-700">R$ {produtoAtivo.precoOferta} no Pix</p>
            </div>
            <button 
              onClick={() => alert('Abrir modal do CupomClic!')}
              className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg text-sm"
            >
              COMPRAR
            </button>
          </div>
        </div>
      )}

      <div className="absolute top-4 right-4 flex flex-col gap-2">
        <button 
          onClick={() => setProdutoAtivo({ nome: "Blazer Alfaiataria", precoOriginal: "120", precoOferta: "60", estoque: 3 })}
          className="bg-blue-600 text-white text-xs px-3 py-1 rounded shadow hover:bg-blue-700"
        >
          🎥 Destacar Blazer
        </button>
        <button 
          onClick={() => setProdutoAtivo(null)}
          className="bg-gray-600 text-white text-xs px-3 py-1 rounded shadow hover:bg-gray-700"
        >
          ✕ Esconder
        </button>
      </div>
    </div>
  );
}
