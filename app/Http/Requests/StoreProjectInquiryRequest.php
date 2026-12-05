<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreProjectInquiryRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        $name = $this->input('full_name');

        if (is_string($name)) {
            $name = trim($name);
            $name = preg_replace_callback(
                "/(^|[\\s'’\\-])(\\p{L})/u",
                static fn (array $matches): string => $matches[1].mb_strtoupper($matches[2], 'UTF-8'),
                $name,
            );

            $this->merge(['full_name' => $name]);
        }
    }

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $serviceOptions = [
            'Software & Development' => [
                'Custom Software Development',
                'Web Development',
                'Web Application Development',
                'Game Development',
                'Game Scripting',
                'Website Maintenance & Bug Fixing',
            ],
            'AI & Automation' => [
                'AI Integration',
                'Workflow Automation',
                'Python Automation',
                'AI-Assisted Solutions',
            ],
            'Data & Research' => [
                'Web Research',
                'Data Entry & Encoding',
                'Data Analysis',
                'Product & Competitor Research',
                'Data Organization',
            ],
            'E-commerce' => [
                'Shopify Store Development',
                'Product Listing & Optimization',
                'Product Research',
                'Amazon PPC Support',
                'E-commerce Store Support',
            ],
            'Video & Motion Design' => [
                'Video Editing',
                'Motion Graphics',
                'Short-Form Video Production',
                'Promotional Video Production',
            ],
            '3D & Creative Production' => [
                '3D Modeling',
                '3D Animation',
                '3D Asset Creation',
                'AI Image Generation',
            ],
        ];

        $category = $this->input('service_category');
        $specificServiceRules = ['nullable', 'string', 'max:150'];
        $customServiceRules = ['nullable', 'string', 'max:2000'];

        if ($category === 'Others') {
            $specificServiceRules[] = 'prohibited';
            $customServiceRules[] = 'required';
        } else {
            $specificServiceRules[] = 'required';
            if (isset($serviceOptions[$category])) {
                $specificServiceRules[] = Rule::in($serviceOptions[$category]);
            }
            $customServiceRules[] = 'prohibited';
        }

        return [
            'submission_token' => ['required', 'uuid'],
            '_honey' => ['nullable', 'prohibited'],
            'full_name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email:rfc', 'max:254'],
            'contact_number' => ['nullable', 'string', 'max:40'],
            'company' => ['nullable', 'string', 'max:150'],
            'project_title' => ['nullable', 'string', 'max:200'],
            'inquiry_type' => ['required', Rule::in([
                'Quote Request',
                'New Project',
                'General Inquiry',
            ])],
            'service_category' => ['required', Rule::in([
                ...array_keys($serviceOptions),
                'Others',
            ])],
            'specific_service' => $specificServiceRules,
            'custom_service' => $customServiceRules,
            'requirements' => ['nullable', 'string', 'max:10000'],
            'budget' => ['nullable', 'string', 'max:120'],
            'timeline' => ['nullable', 'string', 'max:120'],
            'description' => ['required', 'string', 'max:10000'],
        ];
    }
}
