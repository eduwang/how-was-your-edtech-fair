import React, { useState, useEffect } from 'react'
import { collection, addDoc, orderBy, query, onSnapshot } from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { db, storage } from './firebase'
import { useAuth } from './contexts/AuthContext'
import Login from './components/Login'
import Header from './components/Header'
import PostForm from './components/PostForm'
import PostList from './components/PostList'
import './App.css'

function App() {
  const { user, loading: authLoading } = useAuth()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  // 실시간으로 게시글 목록 가져오기
  useEffect(() => {
    if (!user) {
      setPosts([])
      setLoading(false)
      return
    }

    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'))
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const postsData = []
      querySnapshot.forEach((doc) => {
        postsData.push({ id: doc.id, ...doc.data() })
      })
      setPosts(postsData)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [user])

  // 새 게시글 추가
  const addPost = async (postData) => {
    try {
      await addDoc(collection(db, 'posts'), {
        ...postData,
        createdAt: new Date(),
        comments: []
      })
    } catch (error) {
      console.error('게시글 추가 오류:', error)
    }
  }

  // 게시글 삭제 (실제로는 Post 컴포넌트에서 처리됨)
  const handleDeletePost = (postId) => {
    // 삭제는 Post 컴포넌트에서 직접 처리되므로 여기서는 빈 함수
    console.log('게시글 삭제됨:', postId)
  }

  // 인증 로딩 중
  if (authLoading) {
    return (
      <div className="app">
        <div className="loading-screen">
          <div className="loading-spinner"></div>
          <p>로딩 중...</p>
        </div>
      </div>
    )
  }

  // 로그인되지 않은 경우
  if (!user) {
    return <Login />
  }

  // 로그인된 경우
  return (
    <div className="app">
      <Header />

      <main className="app-main">
        <PostForm onAddPost={addPost} />
        
        {loading ? (
          <div className="loading">게시글을 불러오는 중...</div>
        ) : (
          <PostList posts={posts} onDeletePost={handleDeletePost} />
        )}
      </main>
    </div>
  )
}

export default App
