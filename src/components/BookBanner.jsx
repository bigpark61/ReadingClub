import { formatMonth } from '../lib/date';

const BookBanner = ({ book }) => (
  <section className="book-banner">
    <p className="book-banner-label">{formatMonth(book.month)} 이달의 책</p>
    <h2 className="book-banner-title">{book.title}</h2>
    <p className="book-banner-author">{book.author}</p>
    {book.description && <p className="book-banner-desc">{book.description}</p>}
    {book.meeting_at && <p className="book-banner-meeting">📅 {book.meeting_at}</p>}
  </section>
);

export default BookBanner;
