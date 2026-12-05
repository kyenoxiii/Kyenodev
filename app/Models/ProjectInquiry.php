<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $reference
 * @property string $submission_token
 * @property string $full_name
 * @property string $email
 * @property string|null $contact_number
 * @property string|null $company
 * @property string $inquiry_type
 * @property string $service_category
 * @property string|null $specific_service
 * @property string|null $custom_service
 * @property string|null $project_title
 * @property string|null $requirements
 * @property string|null $budget
 * @property string|null $timeline
 * @property string $description
 * @property string $notification_status
 * @property Carbon|null $owner_email_sent_at
 * @property Carbon|null $visitor_email_sent_at
 * @property string|null $pdf_path
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class ProjectInquiry extends Model
{
    protected $fillable = [
        'reference',
        'submission_token',
        'full_name',
        'email',
        'contact_number',
        'company',
        'inquiry_type',
        'service_category',
        'specific_service',
        'custom_service',
        'project_title',
        'requirements',
        'budget',
        'timeline',
        'description',
        'notification_status',
        'owner_email_sent_at',
        'visitor_email_sent_at',
        'pdf_path',
    ];

    protected function casts(): array
    {
        return [
            'owner_email_sent_at' => 'datetime',
            'visitor_email_sent_at' => 'datetime',
        ];
    }
}
