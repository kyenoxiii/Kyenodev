<p align="center"><a href="https://laravel.com" target="_blank"><img src="https://raw.githubusercontent.com/laravel/art/master/logo-lockup/5%20SVG/2%20CMYK/1%20Full%20Color/laravel-logolockup-cmyk-red.svg" width="400" alt="Laravel Logo"></a></p>

<p align="center">
<a href="https://github.com/laravel/framework/actions"><img src="https://github.com/laravel/framework/workflows/tests/badge.svg" alt="Build Status"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/dt/laravel/framework" alt="Total Downloads"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/v/laravel/framework" alt="Latest Stable Version"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/l/laravel/framework" alt="License"></a>
</p>

## About Laravel

Laravel is a web application framework with expressive, elegant syntax. We believe development must be an enjoyable and creative experience to be truly fulfilling. Laravel takes the pain out of development by easing common tasks used in many web projects, such as:

- [Simple, fast routing engine](https://laravel.com/docs/routing).
- [Powerful dependency injection container](https://laravel.com/docs/container).
- Multiple back-ends for [session](https://laravel.com/docs/session) and [cache](https://laravel.com/docs/cache) storage.
- Expressive, intuitive [database ORM](https://laravel.com/docs/eloquent).
- Database agnostic [schema migrations](https://laravel.com/docs/migrations).
- [Robust background job processing](https://laravel.com/docs/queues).
- [Real-time event broadcasting](https://laravel.com/docs/broadcasting).

Laravel is accessible, powerful, and provides tools required for large, robust applications.

## Learning Laravel

Laravel has the most extensive and thorough [documentation](https://laravel.com/docs) and video tutorial library of all modern web application frameworks, making it a breeze to get started with the framework. You can also check out [Laravel Learn](https://laravel.com/learn), where you will be guided through building a modern Laravel application.

If you don't feel like reading, [Laracasts](https://laracasts.com) can help. Laracasts contains thousands of video tutorials on a range of topics including Laravel, modern PHP, unit testing, and JavaScript. Boost your skills by digging into our comprehensive video library.

## Laravel Sponsors

We would like to extend our thanks to the following sponsors for funding Laravel development. If you are interested in becoming a sponsor, please visit the [Laravel Partners program](https://partners.laravel.com).

### Premium Partners

- **[Vehikl](https://vehikl.com)**
- **[Tighten Co.](https://tighten.co)**
- **[Kirschbaum Development Group](https://kirschbaumdevelopment.com)**
- **[64 Robots](https://64robots.com)**
- **[Curotec](https://www.curotec.com/services/technologies/laravel)**
- **[DevSquad](https://devsquad.com/hire-laravel-developers)**
- **[Redberry](https://redberry.international/laravel-development)**
- **[Active Logic](https://activelogic.com)**

## Contributing

Thank you for considering contributing to the Laravel framework! The contribution guide can be found in the [Laravel documentation](https://laravel.com/docs/contributions).

## Code of Conduct

In order to ensure that the Laravel community is welcoming to all, please review and abide by the [Code of Conduct](https://laravel.com/docs/contributions#code-of-conduct).

## Security Vulnerabilities

If you discover a security vulnerability within Laravel, please send an e-mail to Taylor Otwell via [taylor@laravel.com](mailto:taylor@laravel.com). All security vulnerabilities will be promptly addressed.

## License

The Laravel framework is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).

## Project inquiries

The portfolio inquiry form is handled by Laravel. Successful submissions are stored in the database, rendered as PDFs in private local storage, and queued for email notification. The visitor receives a confirmation with their inquiry reference. The owner notification contains the submitted inquiry details as HTML and plain text; the PDF remains stored privately for download/export and is not attached to the owner email.

### Gmail SMTP setup

1. Enable 2-Step Verification on the Google account that will send portfolio mail.
2. Create an App Password in the Google Account security settings. Use this App Password, not the account password.
3. Set these values in the local `.env` file. `.env` is excluded from Git:

   ```dotenv
   APP_URL=https://your-public-portfolio-domain
   MAIL_MAILER=smtp
   MAIL_SCHEME=smtp
   MAIL_HOST=smtp.gmail.com
   MAIL_PORT=587
   MAIL_USERNAME=your-sending-gmail-address
   MAIL_PASSWORD=your-16-character-app-password
   MAIL_FROM_ADDRESS=your-sending-gmail-address
   MAIL_FROM_NAME="${APP_NAME}"
   INQUIRY_NOTIFY_ADDRESS=kylejannsenn@gmail.com
   ```

   Set `APP_URL` to the canonical public site URL. With `QUEUE_CONNECTION=deferred`, the form can show success before email delivery finishes, without a separate queue worker.

4. Clear cached configuration after changing environment values:

   ```bash
   php artisan config:clear
   ```

No SMTP credentials are included in this repository. Mail delivery has not been verified until valid credentials are configured and a real delivery is tested.

### Inquiry email delivery

For fast form responses on this single-site setup, use `QUEUE_CONNECTION=deferred`. Laravel sends the HTTP response first, then runs the email job during request termination; a separate queue worker is not required. Email delivery may finish a few seconds after the visitor sees success.

For durable asynchronous delivery, use `QUEUE_CONNECTION=database`, run the queue migrations, and keep a worker running:

```bash
php artisan migrate
php artisan queue:work database --tries=3
```

In production, run that worker under a process monitor such as Supervisor. Database-queued inquiry notifications retry with increasing delays and record terminal failures in `failed_jobs`. To inspect or retry failed jobs:

```bash
php artisan queue:failed
php artisan queue:retry all
```
