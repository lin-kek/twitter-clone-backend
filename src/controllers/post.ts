import type { Response } from "express";
import { ExtendedRequest } from "../types/extended-request";
import { addPostSchema } from "../schemas/add-post";
import {
  checkIfPostIsLikedByUser,
  createPost,
  findAnswersFromPost,
  findPost,
  likePost,
  unlikePost,
} from "../services/post";
import { addHashtag } from "../services/trend";

export async function addPost(req: ExtendedRequest, res: Response) {
  const data = addPostSchema.safeParse(req.body);
  if (!data.success) {
    return res.status(400).json({ error: data.error.issues });
  }

  if (data.data.answer) {
    const hasAnswerPost = await findPost(parseInt(data.data.answer));
    if (!hasAnswerPost) {
      return res.status(404).json({ error: "Couldn't find original post" });
    }
  }

  const newPost = await createPost(
    req.id as number,
    data.data.body,
    data.data.answer ? parseInt(data.data.answer) : 0,
  );
  if (!newPost) {
    return res
      .status(500)
      .json({ error: "Something went wrong while creating your post" });
  }

  const hashtags = data.data.body.match(/#[a-zA-Z0-9_]+/g);
  if (hashtags) {
    for (let hashtag of hashtags) {
      if (hashtag.length >= 2) {
        await addHashtag(hashtag);
      }
    }
  }

  return res.json({ post: newPost });
}

export async function getPost(req: ExtendedRequest, res: Response) {
  const { id } = req.params;

  if (Array.isArray(id)) {
    return res.status(400).json({ error: "Invalid post id" });
  }

  const postId = parseInt(id);
  if (Number.isNaN(postId)) {
    return res.status(400).json({ error: "Invalid post id" });
  }

  const post = await findPost(postId);
  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  return res.json({ post });
}

export async function getAnswers(req: ExtendedRequest, res: Response) {
  const { id } = req.params;

  if (Array.isArray(id)) {
    return res.status(400).json({ error: "Invalid post id" });
  }

  const postId = parseInt(id);
  if (Number.isNaN(postId)) {
    return res.status(400).json({ error: "Invalid post id" });
  }

  const answers = await findAnswersFromPost(postId);
  if (!answers) {
    return res.status(404).json({ error: "Posts not found" });
  }

  return res.json({ answers });
}

export async function likeToggle(req: ExtendedRequest, res: Response) {
  const { id } = req.params;

  if (Array.isArray(id)) {
    return res.status(400).json({ error: "Invalid post id" });
  }

  const postId = parseInt(id);
  if (Number.isNaN(postId)) {
    return res.status(400).json({ error: "Invalid post id" });
  }

  const liked = await checkIfPostIsLikedByUser(req.id as number, postId);

  try {
    if (liked) {
      await unlikePost(req.id as number, postId);
    } else {
      await likePost(req.id as number, postId);
    }

    return res.json({});
  } catch (error) {
    return res.status(500).json({ error: "Error during toggle like" });
  }
}
