import React, { useState } from 'react'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { storage } from '../firebase'
import { useAuth } from '../contexts/AuthContext'
import './PostForm.css'

const PostForm = ({ onAddPost }) => {
  const { user } = useAuth()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [images, setImages] = useState([])
  const [uploading, setUploading] = useState(false)

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files)
    setImages(files)
  }

  const uploadImages = async (files) => {
    const uploadPromises = files.map(async (file) => {
      const imageRef = ref(storage, `images/${Date.now()}_${file.name}`)
      const snapshot = await uploadBytes(imageRef, file)
      return await getDownloadURL(snapshot.ref)
    })
    return await Promise.all(uploadPromises)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title.trim() || !content.trim() || images.length === 0) {
      alert('제목, 내용, 그리고 최소 하나의 이미지를 입력해주세요.')
      return
    }

    setUploading(true)
    try {
      const imageUrls = await uploadImages(images)
      await onAddPost({
        title: title.trim(),
        content: content.trim(),
        images: imageUrls,
        author: user.displayName,
        authorPhoto: user.photoURL,
        authorId: user.uid
      })
      
      // 폼 초기화
      setTitle('')
      setContent('')
      setImages([])
      document.getElementById('image-input').value = ''
    } catch (error) {
      console.error('업로드 오류:', error)
      alert('업로드 중 오류가 발생했습니다.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="post-form">
      <h2>새 후기 작성</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title">제목</label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="후기 제목을 입력하세요"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="content">내용</label>
          <textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="에듀테크 페어에서의 경험을 자유롭게 작성해주세요"
            rows="4"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="images">사진 (여러 장 선택 가능)</label>
          <input
            type="file"
            id="image-input"
            accept="image/*"
            multiple
            onChange={handleImageChange}
            required
          />
          {images.length > 0 && (
            <div className="image-preview">
              <p>선택된 이미지: {images.length}장</p>
              <div className="preview-images">
                {images.map((file, index) => (
                  <img
                    key={index}
                    src={URL.createObjectURL(file)}
                    alt={`미리보기 ${index + 1}`}
                    className="preview-image"
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <button type="submit" disabled={uploading} className="submit-btn">
          {uploading ? '업로드 중...' : '게시하기'}
        </button>
      </form>
    </div>
  )
}

export default PostForm
