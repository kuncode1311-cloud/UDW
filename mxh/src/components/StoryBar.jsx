import { initialStories } from '../data/posts';

// Dải 5 thẻ khoảnh khắc (Story) đầu bảng tin với hiệu ứng zoom mượt khi rê chuột
function StoryBar() {
  return (
    <section className="tk-stories" aria-label="Khoảnh khắc nổi bật">
      {initialStories.map((story) => (
        <div key={story.id} className="tk-story-card">
          <img src={story.image} alt={story.author} className="tk-story-img" />
          <div className="tk-story-scrim" />
          <div className="tk-story-ring">
            <img src={story.avatar} alt={story.author} />
          </div>
          <div className="tk-story-meta">
            <strong>{story.author}</strong>
            <span>{story.caption}</span>
          </div>
        </div>
      ))}
    </section>
  );
}

export default StoryBar;
