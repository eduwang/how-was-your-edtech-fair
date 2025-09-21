import React, { useState } from 'react'
import './ImageCarousel.css'

const ImageCarousel = ({ images }) => {
  const [currentIndex, setCurrentIndex] = useState(0)

  const goToPrevious = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex === 0 ? images.length - 1 : prevIndex - 1
    )
  }

  const goToNext = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex === images.length - 1 ? 0 : prevIndex + 1
    )
  }

  const goToSlide = (index) => {
    setCurrentIndex(index)
  }

  if (!images || images.length === 0) {
    return null
  }

  return (
    <div className="image-carousel">
      <div className="carousel-container">
        <button 
          className="carousel-btn prev-btn" 
          onClick={goToPrevious}
          disabled={images.length <= 1}
        >
          ‹
        </button>
        
        <div className="carousel-image-container">
          <img
            src={images[currentIndex]}
            alt={`이미지 ${currentIndex + 1}`}
            className="carousel-image"
          />
        </div>
        
        <button 
          className="carousel-btn next-btn" 
          onClick={goToNext}
          disabled={images.length <= 1}
        >
          ›
        </button>
      </div>

      {images.length > 1 && (
        <div className="carousel-indicators">
          {images.map((_, index) => (
            <button
              key={index}
              className={`indicator ${index === currentIndex ? 'active' : ''}`}
              onClick={() => goToSlide(index)}
            />
          ))}
        </div>
      )}

      {images.length > 1 && (
        <div className="carousel-counter">
          {currentIndex + 1} / {images.length}
        </div>
      )}
    </div>
  )
}

export default ImageCarousel
