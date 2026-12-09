import { useForm } from 'react-hook-form';

export default function ContactForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: { name: '', email: '' },
  });

  const onSubmit = (data) => {
    // Synthetic submission; the fixture has no backend.
    console.log(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div>
        <label htmlFor="name">Name</label>
        <input
          id="name"
          className={errors.name ? 'input input--error' : 'input'}
          {...register('name', { required: 'Enter your name' })}
        />
      </div>

      <div>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          className={errors.email ? 'input input--error' : 'input'}
          {...register('email', {
            required: 'Enter your email',
            pattern: { value: /\S+@\S+/, message: 'Enter a valid email' },
          })}
        />
      </div>

      <button type="submit">Send</button>
    </form>
  );
}
