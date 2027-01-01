<?php

namespace App\Notifications;

use App\Models\Enquiry;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class NewEnquiryReceived extends Notification implements ShouldQueue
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
        $e = $this->enquiry;
        $mail = (new MailMessage)
            ->subject("New {$e->type->label()} {$e->reference} from {$e->name}")
            ->greeting("New {$e->type->label()}")
            ->line("**Reference:** {$e->reference}")
            ->line("**Name:** {$e->name}".($e->company ? " ({$e->company})" : ''))
            ->line("**Email:** {$e->email}");

        foreach (['phone' => 'Phone', 'country' => 'Country', 'product_name' => 'Product', 'quantity' => 'Quantity', 'destination' => 'Destination', 'timeframe' => 'Timeframe', 'preferred_time' => 'Preferred time'] as $field => $label) {
            if (filled($e->{$field})) {
                $value = $field === 'quantity' ? trim($e->quantity.' '.$e->unit) : $e->{$field};
                $mail->line("**{$label}:** {$value}");
            }
        }
        if ($e->preferred_date) {
            $mail->line('**Preferred date:** '.$e->preferred_date->format('j M Y'));
        }
        if (filled($e->message)) {
            $mail->line('**Message:**')->line($e->message);
        }

        return $mail->action('Open in admin', url("/admin/enquiries/{$e->id}"))->replyTo($e->email, $e->name);
    }
}
