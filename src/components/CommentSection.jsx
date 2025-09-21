import React, { useState } from 'react'
import { doc, updateDoc, arrayUnion } from 'firebase/firestore'
import { db } from '../firebase'
import { useAuth } from '../contexts/AuthContext'
import './CommentSection.css'

const CommentSection = ({ postId, comments }) => {
  const { user } = useAuth()
  const [newComment, setNewComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmitComment = async (e) => {
    e.preventDefault()
    if (!newComment.trim()) return

    setSubmitting(true)
    try {
      const postRef = doc(db, 'posts', postId)
      await updateDoc(postRef, {
        comments: arrayUnion({
          text: newComment.trim(),
          author: user.displayName,
          authorPhoto: user.photoURL,
          authorId: user.uid,
          createdAt: new Date()
        })
      })
      setNewComment('')
    } catch (error) {
      console.error('댓글 추가 오류:', error)
      alert('댓글 추가 중 오류가 발생했습니다.')
    } finally {
      setSubmitting(false)
    }
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('ko-KR', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="comment-section">
      <h4>댓글 ({comments.length})</h4>
      
      <form onSubmit={handleSubmitComment} className="comment-form">
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="댓글을 작성해주세요..."
          rows="2"
        />
        <button type="submit" disabled={submitting || !newComment.trim()}>
          {submitting ? '작성 중...' : '댓글 작성'}
        </button>
      </form>

      <div className="comments-list">
        {comments.length === 0 ? (
          <p className="no-comments">아직 댓글이 없습니다. 첫 번째 댓글을 작성해보세요!</p>
        ) : (
          comments.map((comment, index) => (
            <div key={index} className="comment">
              <div className="comment-header">
                <div className="comment-author-info">
                  {comment.authorPhoto && (
                    <img 
                      src={comment.authorPhoto} 
                      alt="댓글 작성자" 
                      className="comment-author-avatar"
                    />
                  )}
                  <span className="comment-author">{comment.author}</span>
                </div>
                <span className="comment-date">{formatDate(comment.createdAt)}</span>
              </div>
              <div className="comment-content">
                <p>{comment.text}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default CommentSection
