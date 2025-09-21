import React, { useState } from 'react'
import { doc, updateDoc, arrayUnion, deleteDoc } from 'firebase/firestore'
import { ref, deleteObject } from 'firebase/storage'
import { db, storage } from '../firebase'
import { useAuth } from '../contexts/AuthContext'
import ImageCarousel from './ImageCarousel'
import CommentSection from './CommentSection'
import './Post.css'

const Post = ({ post, onDelete }) => {
  const { user } = useAuth()
  const [showComments, setShowComments] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const formatDate = (date) => {
    return new Date(date.seconds * 1000).toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // Admin 확인 (특정 UID만 모든 게시글 삭제 가능)
  const isAdmin = user && user.uid === 'U34CRt4I5iXEz1xcTazTEhb5tat2'

  // 게시글 삭제 (Admin만 가능)
  const handleDelete = async () => {
    if (!isAdmin) return

    setDeleting(true)
    try {
      // Firebase Storage에서 이미지들 삭제
      if (post.images && post.images.length > 0) {
        const deletePromises = post.images.map(async (imageUrl) => {
          try {
            const imageRef = ref(storage, imageUrl)
            await deleteObject(imageRef)
          } catch (error) {
            console.warn('이미지 삭제 실패:', error)
            // 이미지 삭제 실패해도 게시글은 삭제 진행
          }
        })
        await Promise.all(deletePromises)
      }

      // Firestore에서 게시글 삭제
      await deleteDoc(doc(db, 'posts', post.id))
      
      // 부모 컴포넌트에 삭제 완료 알림
      if (onDelete) {
        onDelete(post.id)
      }
    } catch (error) {
      console.error('게시글 삭제 오류:', error)
      alert('게시글 삭제 중 오류가 발생했습니다.')
    } finally {
      setDeleting(false)
      setShowDeleteModal(false)
    }
  }

  return (
    <article className="post">
      <div className="post-header">
        <h3 className="post-title">{post.title}</h3>
        <div className="post-meta">
          <div className="post-author-info">
            {post.authorPhoto && (
              <img 
                src={post.authorPhoto} 
                alt="작성자" 
                className="author-avatar"
              />
            )}
            <span className="post-author">{post.author}</span>
          </div>
          <span className="post-date">{formatDate(post.createdAt)}</span>
        </div>
      </div>

      <div className="post-content">
        <p>{post.content}</p>
      </div>

      {post.images && post.images.length > 0 && (
        <div className="post-images">
          <ImageCarousel images={post.images} />
        </div>
      )}

      <div className="post-actions">
        <button 
          className="comment-toggle-btn"
          onClick={() => setShowComments(!showComments)}
        >
          {showComments ? '댓글 숨기기' : `댓글 보기 (${post.comments?.length || 0})`}
        </button>
        
        {isAdmin && (
          <button 
            className="admin-delete-btn"
            onClick={() => setShowDeleteModal(true)}
            disabled={deleting}
          >
            {deleting ? '삭제 중...' : '🗑️ 관리자 삭제'}
          </button>
        )}
      </div>

      {showComments && (
        <CommentSection postId={post.id} comments={post.comments || []} />
      )}

      {/* 삭제 확인 모달 */}
      {showDeleteModal && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <h3>관리자 게시글 삭제</h3>
          <p>관리자 권한으로 이 게시글을 삭제하시겠습니까?</p>
          <p className="warning-text">삭제된 게시글은 복구할 수 없습니다.</p>
            <div className="modal-actions">
              <button 
                className="cancel-btn"
                onClick={() => setShowDeleteModal(false)}
                disabled={deleting}
              >
                취소
              </button>
              <button 
                className="confirm-delete-btn"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? '삭제 중...' : '삭제'}
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  )
}

export default Post
