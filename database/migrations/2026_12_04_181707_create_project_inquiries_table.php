<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('project_inquiries', function (Blueprint $table) {
            $table->id();
            $table->string('reference', 40)->unique();
            $table->uuid('submission_token')->unique();
            $table->string('full_name', 120);
            $table->string('email', 254);
            $table->string('inquiry_type', 40);
            $table->string('service_category', 80);
            $table->string('specific_service', 150)->nullable();
            $table->string('custom_service', 2000)->nullable();
            $table->text('requirements')->nullable();
            $table->string('budget', 120)->nullable();
            $table->string('timeline', 120)->nullable();
            $table->text('description');
            $table->string('notification_status', 20)->default('pending')->index();
            $table->timestamp('owner_email_sent_at')->nullable();
            $table->timestamp('visitor_email_sent_at')->nullable();
            $table->string('pdf_path')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('project_inquiries');
    }
};
