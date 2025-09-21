import React from 'react'
import Post from './Post'
import './PostList.css'

const PostList = ({ posts, onDeletePost }) => {
  if (posts.length === 0) {
    return (
      <div className="no-posts">
        <p>아직 게시된 후기가 없습니다. 첫 번째 후기를 작성해보세요! 🎉</p>
      </div>
    )
  }

  return (
    <div className="post-list">
      <h2>전체 후기 ({posts.length}개)</h2>
      <div className="posts-grid">
        {posts.map((post) => (
          <Post key={post.id} post={post} onDelete={onDeletePost} />
        ))}
      </div>
    </div>
  )
}

export default PostList
