<?php

namespace App\Notifications;

use App\Models\Enquiry;
use App\Services\SettingsService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class EnquiryReceivedConfirmation extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public Enquiry $enquiry)
    {
        $this->afterCommit();
    }

    /** @return list<string> */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $settings = app(SettingsService::class);
        $e = $this->enquiry;

        $mail = (new MailMessage)
            ->subject("We received your request ({$e->reference})")
            ->greeting("Thank you, {$e->name}")
            ->line("We have received your {$e->type->label()}. Our team will reply within one to two business days.")
            ->line("Your reference number is **{$e->reference}**. Please quote it if you contact us.");

        if ($e->product_name) {
            $mail->line("Product: {$e->product_name}");
        }

        return $mail
            ->line('If your request is urgent, call us on '.$settings->get('primary_phone').'.')
            ->salutation('SANDARA Aung Co., Limited team');
    }
}
