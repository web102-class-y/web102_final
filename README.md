# Web Development Final Project - *NotiaHub*

Submitted by: **Haoyang Li**

This web app: **NotiaHub is a community forum for players of the game Notia. Anyone can post a question, guide, build, bug report or piece of fan art, browse the home feed sorted by newest or most upvoted, search posts by title, filter by flag, and open a post page to read the full content, watch an embedded video, upvote it, and discuss it in the comments. Posts are tied to a randomly assigned user ID (with an optional secret key), so only their author can edit or delete them.**

Time spent: **2** hours spent in total

## Required Features

The following **required** functionality is completed:


- [x] **Web app includes a create form that allows the user to create posts**
  - Form requires users to add a post title
  - Forms should have the *option* for users to add: 
    - additional textual content
    - an image added as an external image URL
- [x] **Web app includes a home feed displaying previously created posts**
  - Web app must include home feed displaying previously created posts
  - By default, each post on the posts feed should show only the post's:
    - creation time
    - title 
    - upvotes count
  - Clicking on a post should direct the user to a new page for the selected post
- [x] **Users can view posts in different ways**
  - Users can sort posts by either:
    -  creation time
    -  upvotes count
  - Users can search for posts by title
- [x] **Users can interact with each post in different ways**
  - The app includes a separate post page for each created post when clicked, where any additional information is shown, including:
    - content
    - image
    - comments
  - Users can leave comments underneath a post on the post page
  - Each post includes an upvote button on the post page. 
    - Each click increases the post's upvotes count by one
    - Users can upvote any post any number of times

- [x] **A post that a user previously created can be edited or deleted from its post pages**
  - After a user creates a new post, they can go back and edit the post
  - A previously created post can be deleted from its post page

The following **optional** features are implemented:


- [x] Web app implements pseudo-authentication
  - Users can only edit and delete posts or delete comments by entering the secret key, which is set by the user during post creation
  - **or** upon launching the web app, the user is assigned a random user ID. It will be associated with all posts and comments that they make and displayed on them
  - For both options, only the original user author of a post can update or delete it
- [x] Users can repost a previous post by referencing its post ID. On the post page of the new post
  - Users can repost a previous post by referencing its post ID
  - On the post page of the new post, the referenced post is displayed and linked, creating a thread
- [x] Users can customize the interface
  - e.g., selecting the color scheme or showing the content and image of each post on the home feed
- [x] Users can add more characterics to their posts
  - Users can share and view web videos
  - Users can set flags such as "Question" or "Opinion" while creating a post
  - Users can filter posts by flags on the home feed
  - Users can upload images directly from their local machine as an image file
- [x] Web app displays a loading animation whenever data is being fetched

The following **additional** features are implemented:

* [x] **Both pseudo-authentication modes at once** — every visitor is assigned a random user ID and display name on first launch (stored in `localStorage`), *and* a post can carry an optional secret key that unlocks editing/deleting from any other device.
* [x] **Three color themes** — dark, light and sakura, cycled from the navbar and remembered between visits.
* [x] **Debounced search** — the title search waits 300ms before querying Supabase instead of firing on every keystroke.
* [x] **Server-side sorting, searching and filtering** — sort, `ilike` title search and flag filters are all done by Postgres, not in the browser.
* [x] **YouTube / Vimeo link parsing** — a normal watch URL, `youtu.be` short link or Shorts link is converted into a playable embed; anything else falls back to a plain link.
* [x] **Relative timestamps** ("3 hours ago") with the exact date on hover.
* [x] **Comment authors can delete their own comments**, and the post author can moderate any comment on their post.
* [x] **Graceful empty / 404 / error states**, plus an in-app banner if the Supabase keys are missing.
* [x] **Local image upload** goes to a public Supabase Storage bucket and is previewed inline before posting.

## Setup

1. `npm install`
4. Copy your Supabase **Project URL** and **anon public key** from *Project Settings > API* into `.env`:
   ```
   VITE_SUPABASE_URL="https://your-project-ref.supabase.co"
   VITE_SUPABASE_ANON_KEY="your-anon-public-key"
   ```
5. `npm run dev` and open the printed localhost URL.

## Video Walkthrough

Here's a walkthrough of implemented user stories:

The walkthrough covers: browsing the home feed, sorting by newest / most upvoted, searching by title, filtering by flag, creating a post with an image and a video, opening the post page, upvoting, commenting, editing the post, switching the color scheme, and deleting the post.

<img src='demo.gif' title='Video Walkthrough' width='' alt='Video Walkthrough' />

<!-- Replace this with whatever GIF tool you used! -->
GIF created with [ScreenToGif](https://www.screentogif.com/)  
<!-- Recommended tools:
[Kap](https://getkap.co/) for macOS
[ScreenToGif](https://www.screentogif.com/) for Windows
[peek](https://github.com/phw/peek) for Linux. -->

## Notes

The trickiest part was deciding how "ownership" of a post should work without real authentication. Using only a secret key means you lose your post the moment you forget the key, and using only a random `localStorage` ID means you lose everything when you clear your browser. NotiaHub therefore supports both: the random ID hides the edit/delete buttons from everyone except the author automatically, and the optional secret key is an escape hatch that unlocks the same controls from any device.

Getting reposts right also took a couple of tries — the `repost_of` foreign key points back at `posts`, so deleting an original post would break the child unless the constraint is `on delete set null`. The post page handles that case explicitly and shows "that original post is no longer available" instead of crashing.

Finally, sorting/searching had to happen in the database rather than in React state: `.order(orderBy, { ascending: false })` and `.ilike('title', '%...%')` keep the feed correct even once there are more posts than one page of client-side state.

## License

    Copyright 2026 Haoyang Li

    Licensed under the Apache License, Version 2.0 (the "License");
    you may not use this file except in compliance with the License.
    You may obtain a copy of the License at

        http://www.apache.org/licenses/LICENSE-2.0

    Unless required by applicable law or agreed to in writing, software
    distributed under the License is distributed on an "AS IS" BASIS,
    WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
    See the License for the specific language governing permissions and
    limitations under the License.
