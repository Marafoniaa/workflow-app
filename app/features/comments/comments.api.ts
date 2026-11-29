export const useCommentsDomain = () => {
  const addComment = async (requestId: number, text: string) => {
    return await $fetch('/api/comments', {
      method: 'POST',
      body: { requestId, text }
    })
  }

  return {
    addComment
  }
}
