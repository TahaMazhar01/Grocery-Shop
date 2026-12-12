import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Banknote,
  Mail,
  MapPin,
  MessageCircle,
  Plus,
  ShoppingBasket,
  Sprout,
  Truck,
} from 'lucide-react';
import { useStore } from '../context';
import { whatsappLink } from '../lib/catalog';
import { WhatsAppIcon } from '../components/Layout';
import { CartContent } from '../components/Cart';

const answers = [
  [
    'How do I place an order?',
    'Add your groceries to your basket, click “Proceed to Checkout (COD)”, enter your name and delivery address, and place your order directly via WhatsApp. The store will confirm your items, delivery charges, and dispatch time with you.',
  ],
  [
    'What payment methods are supported?',
    'We currently accept Cash on Delivery (COD) only. You pay in cash when your fresh groceries arrive safely at your doorstep.',
  ],
  [
    'Where do you deliver?',
    'We deliver across Karachi and designated nearby areas. The store will verify and confirm delivery charges for your area upon receiving your WhatsApp order.',
  ],
  [
    'Can I ask for a different pack size?',
    'Of course. Choose an available pack on the product page or include a note in your checkout form. The store will confirm availability with you.',
  ],
  [
    'Why might the final price differ slightly?',
    'Certain fresh items (like vegetables and fruits) are weighed when packing. The final exact weight and amount, along with delivery charges, are verified before dispatch.',
  ],
  [
    'Will my basket still be here later?',
    'Your basket, favourites, and delivery address are remembered in this browser. Clearing browser data will reset them.',
  ],
  [
    'Can I change something after sending my list?',
    'Yes! Simply reply in the same WhatsApp conversation and inform the store of any changes before your parcel is dispatched.',
  ],
];

export function FAQ({ compact = false }: { compact?: boolean }) {
  return (
    <div className="faq-list">
      {answers.slice(0, compact ? 3 : undefined).map(([q, a]) => (
        <details key={q}>
          <summary>
            {q}
            <Plus size={18} />
          </summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}

export function About() {
  const { config } = useStore();
  return (
    <div className="section-shell info-page">
      <div className="eyebrow">A PLACE FOR THE EVERYDAY</div>
      <h1>
        Good food belongs
        <br />
        <em>in everyday life.</em>
      </h1>
      <div className="about-layout">
        <img
          src={config.hero.image}
          alt="Fresh grocery produce"
          width="1536"
          height="1024"
        />
        <div>
          <h2>
            A little more thought.
            <br />
            A little less fuss.
          </h2>
          <p>
            A full fridge isn’t the whole story. It’s breakfast before a busy day. Something warm at
            the end of it. A table with room for one more.
          </p>
          <p>
            That’s the idea behind {config.brand}: a simple place to find the fresh groceries you need,
            with straightforward Cash on Delivery and direct WhatsApp support.
          </p>
          <p>Browse at your own pace. Keep your favourites close. And when you’re ready, order with ease.</p>
          <Link className="btn" to="/shop">
            Find your good things <ArrowRight size={18} />
          </Link>
        </div>
      </div>
      {config.demo && (
        <p className="demo-note">
          Demonstration storefront for {config.brand}. Products, imagery, and prices are illustrative.
        </p>
      )}
    </div>
  );
}

export function Contact() {
  const { config } = useStore();
  const link = whatsappLink(
    config.whatsapp,
    `Hello ${config.brand}! I have a question about your groceries.`
  );

  return (
    <div className="section-shell info-page contact-page">
      <div className="eyebrow">PULL UP A CHAIR</div>
      <h1>
        Let’s talk
        <br />
        <em>groceries.</em>
      </h1>
      <p className="info-lead">
        A question about an ingredient, a pack size, or delivery to your doorstep? Start here.
      </p>

      <div className="contact-grid">
        <div className="contact-main">
          <WhatsAppIcon size={40} />
          <h2>A little hello goes a long way.</h2>
          <p>Message our team on WhatsApp to check availability, ask about delivery, or share your grocery list.</p>
          {link ? (
            <a className="btn" href={link} target="_blank" rel="noopener noreferrer">
              Chat on WhatsApp <ArrowUpRight size={18} />
            </a>
          ) : (
            <div className="notice">
              WhatsApp contact is being configured. You can explore the shelves and build your list in the meantime.
            </div>
          )}
          <Link className="text-link" to="/shop">
            Back to the shelves <ArrowRight size={16} />
          </Link>
        </div>

        <div className="contact-details">
          <div>
            <MapPin size={24} />
            <h3>Your neighbourhood</h3>
            <p>{config.serviceArea || 'Karachi and nearby delivery areas'}</p>
          </div>
          {config.email && (
            <div>
              <Mail size={24} />
              <h3>Drop us an email</h3>
              <a href={`mailto:${config.email}`}>{config.email}</a>
            </div>
          )}
          <div>
            <Banknote size={24} />
            <h3>Payment Method</h3>
            <p>Cash on Delivery (COD) for all doorstep deliveries.</p>
          </div>
          <div>
            <ShoppingBasket size={24} />
            <h3>Already have a list?</h3>
            <p>Your basket prepares an order slip with all items and details.</p>
            <Link className="text-link" to="/cart">
              Open your basket <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Delivery() {
  const { config } = useStore();

  return (
    <div className="section-shell info-page narrow-page">
      <div className="eyebrow">FROM YOUR BASKET TO YOUR DOORSTEP</div>
      <h1>
        A simple way
        <br />
        <em>to shop.</em>
      </h1>

      <div className="info-steps">
        {[
          [
            ShoppingBasket,
            'Make your list',
            'Explore the shelves, choose your pack sizes, and add what you need to your basket.',
          ],
          [
            Truck,
            'Fill delivery details & COD',
            'Enter your delivery address and contact info. Payment is strictly Cash on Delivery (COD).',
          ],
          [
            MessageCircle,
            'Send order via WhatsApp',
            'Your complete order slip is generated and sent directly to the store on WhatsApp for dispatch confirmation.',
          ],
        ].map(([Icon, title, text], i) => {
          const I = Icon as typeof Sprout;
          return (
            <article key={i}>
              <I size={27} strokeWidth={1.2} />
              <div>
                <h2>{title as string}</h2>
                <p>{text as string}</p>
              </div>
            </article>
          );
        })}
      </div>

      <div className="delivery-note">
        <h2>About delivery & COD</h2>
        <p>{config.deliveryNote}</p>
        {config.serviceArea && <p>Service area: {config.serviceArea}</p>}
        <Link to="/contact" className="text-link">
          Ask the store <ArrowUpRight size={16} />
        </Link>
      </div>

      <h2>A few useful answers</h2>
      <FAQ />
    </div>
  );
}

export function FAQPage() {
  return (
    <div className="section-shell info-page narrow-page">
      <div className="eyebrow">THE USEFUL LITTLE DETAILS</div>
      <h1>
        You asked.
        <br />
        <em>Here’s the good stuff.</em>
      </h1>
      <FAQ />
      <div className="faq-contact">
        <p>Still have something on your mind?</p>
        <Link className="btn" to="/contact">
          Let’s talk <ArrowRight size={17} />
        </Link>
      </div>
    </div>
  );
}

export function Privacy() {
  return (
    <div className="section-shell info-page narrow-page">
      <div className="eyebrow">YOUR BROWSER. YOUR BASKET.</div>
      <h1>
        A little about
        <br />
        <em>your data.</em>
      </h1>
      <div className="prose">
        <h2>What this storefront saves</h2>
        <p>
          Your basket, favourites, and delivery address are saved locally in your browser storage for convenience.
          They are not stored in any external database and are never tracked across devices.
        </p>

        <h2>Cash on Delivery & WhatsApp</h2>
        <p>
          When you place an order, the order slip is sent via WhatsApp directly to our store. We do not collect or
          store credit cards or bank details. Payment is conducted in cash upon delivery.
        </p>

        <h2>Images and hosting</h2>
        <p>
          All product photos and assets are served directly with the site. Connection logs are managed routinely by
          the hosting provider.
        </p>
      </div>
    </div>
  );
}

export function CartPage() {
  return (
    <div className="section-shell info-page cart-page">
      <div className="eyebrow">ROOM FOR GOOD THINGS</div>
      <h1>Your basket & checkout.</h1>
      <CartContent />
    </div>
  );
}

export function NotFound() {
  return (
    <div className="section-shell empty-state not-found">
      <Sprout size={60} strokeWidth={1} />
      <div className="eyebrow">A LITTLE OFF THE BEATEN AISLE</div>
      <h1>This shelf isn’t here.</h1>
      <p>There are plenty of good things back at the market.</p>
      <Link className="btn" to="/shop">
        Back to the shelves <ArrowRight size={17} />
      </Link>
    </div>
  );
}
