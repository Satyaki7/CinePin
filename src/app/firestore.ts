import { 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  query, 
  where, 
  deleteDoc,
  updateDoc,
  arrayUnion,
  arrayRemove
} from "firebase/firestore";
import { db } from "./firebase";
import type { Board, Movie } from "./types";

const BOARDS_COLLECTION = "boards";

export async function getUserBoards(uid: string): Promise<Board[]> {
  const q = query(collection(db, BOARDS_COLLECTION), where("userId", "==", uid));
  const querySnapshot = await getDocs(q);
  const boards: Board[] = [];
  querySnapshot.forEach((doc) => {
    boards.push({ id: doc.id, ...doc.data() } as Board);
  });
  return boards.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function createBoard(uid: string, name: string, description: string, initialMovies: Movie[] = []): Promise<Board> {
  const boardRef = doc(collection(db, BOARDS_COLLECTION));
  const newBoard: Board & { userId: string } = {
    id: boardRef.id,
    name,
    description,
    movies: initialMovies,
    createdAt: new Date().toISOString(),
    userId: uid
  };
  await setDoc(boardRef, newBoard);
  return newBoard;
}

export async function deleteBoard(boardId: string) {
  await deleteDoc(doc(db, BOARDS_COLLECTION, boardId));
}

export async function addMovieToBoard(boardId: string, movie: Movie) {
  const boardRef = doc(db, BOARDS_COLLECTION, boardId);
  await updateDoc(boardRef, {
    movies: arrayUnion(movie)
  });
}

export async function removeMovieFromBoard(boardId: string, movie: Movie) {
  const boardRef = doc(db, BOARDS_COLLECTION, boardId);
  await updateDoc(boardRef, {
    movies: arrayRemove(movie)
  });
}
